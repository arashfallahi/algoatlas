import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { StudyState } from '../study/study-state';

export interface Turnstile {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      'response-field': false;
      appearance: 'interaction-only';
      size: 'compact';
      theme: 'light' | 'dark';
      retry: 'auto';
      'retry-interval': number;
      callback: (token: string) => void;
      'expired-callback': () => void;
      'before-interactive-callback': () => void;
      'after-interactive-callback': () => void;
      'timeout-callback': () => void;
      'error-callback': (code: string) => boolean;
      'unsupported-callback': () => void;
    },
  ): string;
  remove(id: string): void;
}

type VerificationState =
  | { status: 'checking' | 'interactive' }
  | { status: 'ready'; token: string }
  | { status: 'error'; message: string };

const loadError =
  'Couldn’t load the security check. Allow challenges.cloudflare.com and try again.';
const checkError = 'The security check failed. Try again or use a different browser or network.';
const configurationError = 'The security check isn’t configured for this site.';
let script: Promise<Turnstile> | undefined;

async function loadSiteKey() {
  try {
    const response = await fetch('/api/feedback', { signal: AbortSignal.timeout(8000) });
    if (response.status === 503) return { error: 'Feedback isn’t configured on this site.' };
    if (response.ok) {
      const data = await response.json().catch(() => null);
      const siteKey: unknown = data?.siteKey;
      if (typeof siteKey === 'string' && siteKey.trim()) return { siteKey: siteKey.trim() };
      return { error: 'The feedback service is unavailable on this site.' };
    }
  } catch {
    // Network failures and timeouts can be retried from the dialog.
  }
  return { error: 'Couldn’t reach the feedback service. Please try again.' };
}

function loadTurnstile(): Promise<Turnstile> {
  const browser = window as Window & { turnstile?: Turnstile };
  if (browser.turnstile) return Promise.resolve(browser.turnstile);
  return (script ??= new Promise<Turnstile>((resolve, reject) => {
    const tag = document.createElement('script');
    const fail = () => {
      clearTimeout(timer);
      tag.onerror = tag.onload = null;
      tag.remove();
      script = undefined;
      reject(new Error('Turnstile failed to load'));
    };
    const timer = setTimeout(fail, 12000);
    tag.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    tag.onerror = fail;
    tag.onload = () => {
      clearTimeout(timer);
      if (browser.turnstile) resolve(browser.turnstile);
      else fail();
    };
    document.head.appendChild(tag);
  }));
}

@Component({
  selector: 'app-feedback-verification',
  host: { class: 'contents' },
  template: `
    @let check = state();
    <div
      #widget
      class="flex justify-center"
      [class.absolute]="check.status !== 'interactive'"
    ></div>
    @if (check.status === 'error') {
      <div class="text-sm text-muted text-center wrap-anywhere">
        <p role="alert">{{ check.message }}</p>
        <button type="button" class="text-brand underline p-1" (click)="verify()">Try again</button>
      </div>
    }
  `,
})
export class FeedbackVerification {
  protected readonly state = signal<VerificationState>({ status: 'checking' });
  readonly status = computed(() => this.state().status);
  private readonly container = viewChild.required<ElementRef<HTMLElement>>('widget');
  private readonly study = inject(StudyState);
  private readonly destroyRef = inject(DestroyRef);
  private dispose?: () => void;

  constructor() {
    afterNextRender(() => void this.verify());
    this.destroyRef.onDestroy(() => this.dispose?.());
  }

  takeToken() {
    const check = this.state();
    if (check.status !== 'ready') return '';
    this.dispose?.();
    this.state.set({ status: 'checking' });
    return check.token;
  }

  async verify() {
    this.dispose?.();
    this.state.set({ status: 'checking' });
    let active = true;
    let retried = false;
    let timer: number | undefined;
    let removeWidget: (() => void) | undefined;
    this.dispose = () => {
      if (!active) return;
      active = false;
      clearTimeout(timer);
      removeWidget?.();
    };
    const fail = (message: string) => {
      if (!active) return;
      this.state.set({ status: 'error', message });
      this.dispose?.();
    };

    const config = await loadSiteKey();
    if (!active) return;
    if (config.siteKey === undefined) return fail(config.error);
    const turnstile = await loadTurnstile().catch(() => null);
    if (!active) return;
    if (!turnstile) return fail(loadError);

    // Let visitors restart a stalled check without discarding a slow, valid response.
    const waitForToken = () => {
      if (!active) return;
      clearTimeout(timer);
      this.state.set({ status: 'checking' });
      timer = window.setTimeout(() => {
        this.state.set({
          status: 'error',
          message: 'The security check is taking longer than usual.',
        });
      }, 20000);
    };
    try {
      waitForToken();
      const id = turnstile.render(this.container().nativeElement, {
        sitekey: config.siteKey,
        action: 'feedback',
        'response-field': false,
        appearance: 'interaction-only',
        size: 'compact',
        theme: this.study.dark() ? 'dark' : 'light',
        retry: 'auto',
        'retry-interval': 3000,
        callback: (token) => {
          if (!active) return;
          if (!token?.trim()) return fail(checkError);
          clearTimeout(timer);
          retried = false;
          this.state.set({ status: 'ready', token });
        },
        'expired-callback': waitForToken,
        'before-interactive-callback': () => {
          if (!active) return;
          clearTimeout(timer);
          this.state.set({ status: 'interactive' });
        },
        'after-interactive-callback': () => {
          if (this.status() === 'interactive') waitForToken();
        },
        'timeout-callback': () => fail('The security check timed out. Please try again.'),
        'unsupported-callback': () =>
          fail('Please use a browser that supports the security check.'),
        'error-callback': (code) => {
          if (!active) return true;
          console.warn('Feedback Turnstile error', code);
          // Give Turnstile one automatic retry for transient challenge and iframe errors.
          if (!retried && /^(110600|110620|200500|300\d{3}|600\d{3})$/.test(code)) {
            retried = true;
            waitForToken();
            return false;
          }
          if (/^(110100|110110|110200|400020|400021|400070)$/.test(code)) fail(configurationError);
          else fail(code === '200500' ? loadError : checkError);
          return true;
        },
      });
      removeWidget = () => turnstile.remove(id);
      if (!active) removeWidget();
    } catch {
      fail(checkError);
    }
  }
}
