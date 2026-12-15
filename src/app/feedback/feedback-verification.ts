import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { StudyState } from '../study/study-state';

interface Turnstile {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      appearance: 'interaction-only';
      theme: 'light' | 'dark';
      size: 'compact';
      retry: 'never';
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => boolean;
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
    <div [hidden]="state() === 'ready'" class="text-sm text-muted text-center">
      <div #widget class="flex justify-center"></div>
      @if (state() === 'unavailable') {
        <p role="alert">Feedback is temporarily unavailable.</p>
        <button type="button" class="text-brand underline p-1" (click)="verify()">Try again</button>
      } @else if (state() === 'checking') {
        <p role="status">Checking your connection…</p>
      }
    </div>
  `,
})
export class FeedbackVerification {
  readonly verified = output<string>();
  protected readonly state = signal<'checking' | 'ready' | 'unavailable'>('checking');
  private readonly container = viewChild.required<ElementRef<HTMLElement>>('widget');
  private readonly study = inject(StudyState);
  private readonly destroyRef = inject(DestroyRef);
  private removeWidget?: () => void;

  constructor() {
    afterNextRender(() => void this.verify());
    this.destroyRef.onDestroy(() => this.removeWidget?.());
  }

  async verify() {
    this.removeWidget?.();
    this.removeWidget = undefined;
    this.state.set('checking');
    try {
      const response = await fetch('/api/feedback', { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('Feedback unavailable');
      const { siteKey } = await response.json();
      if (typeof siteKey !== 'string' || !siteKey) throw new Error('Missing site key');
      if (this.destroyRef.destroyed) return;
      const turnstile = await loadTurnstile();
      if (this.destroyRef.destroyed) return;
      const id = turnstile.render(this.container().nativeElement, {
        sitekey: siteKey,
        action: 'feedback',
        appearance: 'interaction-only',
        theme: this.study.dark() ? 'dark' : 'light',
        size: 'compact',
        retry: 'never',
        callback: (token) => this.update('ready', token),
        'expired-callback': () => this.update('checking'),
        'error-callback': () => {
          this.update('unavailable');
          return true;
        },
      });
      this.removeWidget = () => turnstile.remove(id);
    } catch {
      this.update('unavailable');
    }
  }

  private update(state: 'ready' | 'checking' | 'unavailable', token = '') {
    if (this.destroyRef.destroyed) return;
    this.state.set(state);
    this.verified.emit(token);
  }
}
