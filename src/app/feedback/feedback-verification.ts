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

interface Turnstile {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      'response-field': false;
      retry: 'never';
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': (code: string) => boolean;
      'unsupported-callback': () => void;
    },
  ): string;
  remove(id: string): void;
}

let script: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  const browser = window as Window & { turnstile?: Turnstile };
  if (browser.turnstile) return Promise.resolve(browser.turnstile);
  return (script ??= new Promise<Turnstile>((resolve, reject) => {
    const tag = document.createElement('script');
    const fail = () => {
      clearTimeout(timer);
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
    <div #widget class="absolute"></div>
    @if (unavailable()) {
      <div class="text-sm text-muted text-center">
        <p role="alert">Feedback is temporarily unavailable.</p>
        <button type="button" class="text-brand underline p-1" (click)="verify()">Try again</button>
      </div>
    }
  `,
})
export class FeedbackVerification {
  private readonly token = signal('');
  protected readonly unavailable = signal(false);
  readonly checking = computed(() => !this.token() && !this.unavailable());
  readonly ready = computed(() => !!this.token());
  private readonly container = viewChild.required<ElementRef<HTMLElement>>('widget');
  private readonly destroyRef = inject(DestroyRef);
  private dispose?: () => void;

  constructor() {
    afterNextRender(() => void this.verify());
    this.destroyRef.onDestroy(() => this.dispose?.());
  }

  takeToken() {
    const token = this.token();
    this.token.set('');
    return token;
  }

  async verify() {
    this.dispose?.();
    this.unavailable.set(false);
    let active = true;
    let timer: number | undefined;
    let removeWidget: (() => void) | undefined;
    this.dispose = () => {
      active = false;
      clearTimeout(timer);
      removeWidget?.();
    };
    const fail = () => {
      if (!active) return;
      active = false;
      clearTimeout(timer);
      this.token.set('');
      this.unavailable.set(true);
    };
    // A blocked iframe may never call back, even after the script has loaded.
    const waitForToken = () => {
      if (!active) return;
      clearTimeout(timer);
      this.token.set('');
      timer = window.setTimeout(fail, 20000);
    };
    try {
      const response = await fetch('/api/feedback', { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('Feedback unavailable');
      const { siteKey } = await response.json();
      if (typeof siteKey !== 'string' || !siteKey) throw new Error('Missing site key');
      if (!active) return;
      const turnstile = await loadTurnstile();
      if (!active) return;
      waitForToken();
      const id = turnstile.render(this.container().nativeElement, {
        sitekey: siteKey,
        action: 'feedback',
        'response-field': false,
        retry: 'never',
        callback: (token) => {
          if (!active) return;
          clearTimeout(timer);
          this.token.set(token);
        },
        'expired-callback': waitForToken,
        'unsupported-callback': fail,
        'error-callback': (code) => {
          console.warn('Feedback Turnstile error', code);
          fail();
          return true;
        },
      });
      removeWidget = () => turnstile.remove(id);
    } catch {
      fail();
    }
  }
}
