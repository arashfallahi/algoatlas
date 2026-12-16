import { Component, computed, DestroyRef, inject, signal, viewChild } from '@angular/core';
import {
  LucideCheck,
  LucideLoaderCircle,
  LucideMessageSquareText,
  LucideStar,
  LucideX,
} from '@lucide/angular';
import { FeedbackVerification } from './feedback-verification';

@Component({
  selector: 'app-feedback',
  imports: [
    FeedbackVerification,
    LucideCheck,
    LucideLoaderCircle,
    LucideMessageSquareText,
    LucideStar,
    LucideX,
  ],
  templateUrl: './feedback.html',
  styleUrl: './feedback.scss',
  host: {
    '(window:offline)': 'online.set(false)',
    '(window:online)': 'online.set(true)',
  },
})
export class Feedback {
  private readonly verification = viewChild(FeedbackVerification);
  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly open = signal(false);
  protected readonly online = signal(navigator.onLine);
  protected readonly message = signal('');
  protected readonly rating = signal<number | null>(null);
  protected readonly sending = signal(false);
  protected readonly rateLimited = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal('');
  protected readonly submitStatus = computed(() => {
    if (this.sending()) return 'Sending…';
    if (!this.open() || this.rateLimited()) return '';
    if (!this.online()) return 'Waiting for connection…';
    const status = this.verification()?.status();
    if (status === 'interactive') return 'Complete security check';
    if (status === 'checking') return 'Running security check…';
    return '';
  });
  protected readonly canSend = computed(
    () =>
      this.online() &&
      this.verification()?.status() === 'ready' &&
      !this.sending() &&
      !this.rateLimited() &&
      (!!this.message().trim() || !!this.rating()),
  );
  private lastAttempt?: { content: string; id: string };
  private retryTimer?: number;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.retryTimer));
  }

  protected close() {
    this.open.set(false);
    this.sent.set(false);
    this.error.set('');
  }

  protected async send(event: SubmitEvent) {
    event.preventDefault();
    const verification = this.verification();
    if (!verification || !this.canSend()) return;

    const feedback = {
      message: this.message().trim(),
      rating: this.rating(),
      page: location.pathname,
    };
    // Keep retries idempotent even when the previous response was lost.
    const content = JSON.stringify(feedback);
    if (this.lastAttempt?.content !== content) {
      this.lastAttempt = { content, id: crypto.randomUUID() };
    }
    const token = verification.takeToken();
    this.sending.set(true);
    this.error.set('');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...feedback, id: this.lastAttempt.id, token }),
        signal: AbortSignal.timeout(18000),
      });
      // Cloudflare can return an HTML 429 before the request reaches the Function.
      if (response.status === 429) {
        const seconds = Number(response.headers.get('Retry-After'));
        const wait = Number.isInteger(seconds) && seconds > 0 && seconds <= 60 ? seconds : 60;
        this.rateLimited.set(true);
        this.retryTimer = window.setTimeout(() => this.rateLimited.set(false), wait * 1000);
        return;
      }
      if (!response.ok || (await response.json()).ok !== true) {
        throw new Error('Feedback was not confirmed');
      }
      this.lastAttempt = undefined;
      this.sent.set(true);
      this.message.set('');
      this.rating.set(null);
    } catch {
      this.error.set('Submission couldn’t be confirmed. Please try again.');
      // Reopening the dialog or reconnecting may have already created a fresh widget.
      if (this.verification() === verification) void verification.verify();
    } finally {
      this.sending.set(false);
    }
  }
}
