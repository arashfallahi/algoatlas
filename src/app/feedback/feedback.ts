import { Component, computed, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { LucideCheck, LucideMessageSquareText, LucideStar, LucideX } from '@lucide/angular';
import { FeedbackVerification } from './feedback-verification';

@Component({
  selector: 'app-feedback',
  imports: [FeedbackVerification, LucideCheck, LucideMessageSquareText, LucideStar, LucideX],
  templateUrl: './feedback.html',
  styleUrl: './feedback.scss',
})
export class Feedback {
  private readonly verification = viewChild(FeedbackVerification);
  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly open = signal(false);
  protected readonly message = signal('');
  protected readonly rating = signal<number | null>(null);
  protected readonly token = signal('');
  protected readonly sending = signal(false);
  protected readonly rateLimited = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal('');
  protected readonly canSend = computed(
    () =>
      !!this.token() &&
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
    this.token.set('');
    this.sent.set(false);
    this.error.set('');
  }

  protected async send(event: SubmitEvent) {
    event.preventDefault();
    if (!this.canSend()) return;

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
    const token = this.token();
    this.token.set('');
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
      // A Turnstile token can only be verified once, even if email delivery failed.
      void this.verification()?.verify();
    } finally {
      this.sending.set(false);
    }
  }
}
