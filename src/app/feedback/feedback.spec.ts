import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Feedback } from './feedback';

interface WidgetOptions {
  callback: (token: string) => void;
  'expired-callback': () => void;
  'unsupported-callback': () => void;
}

describe('Feedback', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  function setup() {
    const render = vi.fn((_element: HTMLElement, options: WidgetOptions) => {
      options.callback(crypto.randomUUID());
      return 'widget';
    });
    const remove = vi.fn();
    vi.stubGlobal('turnstile', { render, remove });
    const request = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'POST' ? Response.json({ ok: true }) : Response.json({ siteKey: 'public' }),
    );
    vi.stubGlobal('fetch', request);
    const fixture = TestBed.createComponent(Feedback);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const dialog = element.querySelector('dialog')!;
    // jsdom does not implement native modal dialogs.
    dialog.showModal = () => (dialog.open = true);
    const trigger = element.querySelector('button')!;
    const send = element.querySelector<HTMLButtonElement>('[type="submit"]')!;
    const comment = element.querySelector('textarea')!;
    const stars = element.querySelectorAll<HTMLInputElement>('[type="radio"]');
    const enter = (value: string) => {
      comment.value = value;
      comment.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const open = async () => {
      trigger.click();
      fixture.detectChanges();
      await vi.waitFor(() => expect(render).toHaveBeenCalledOnce());
      fixture.detectChanges();
    };
    return { fixture, dialog, open, send, stars, comment, enter, request, render, remove };
  }

  it('shows progress from the site key request until verification finishes', async () => {
    const { open, send, render } = setup();
    const opening = open();
    expect(render).not.toHaveBeenCalled();
    expect(send.disabled).toBe(true);
    expect(send.textContent).toContain('Running security check');
    expect(send.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    await opening;
    expect(send.textContent).toContain('Send feedback');
    expect(send.querySelector('svg')).toBeNull();
    expect(send.disabled).toBe(true);
  });

  it('keeps the draft offline and checks again when the connection returns', async () => {
    const { fixture, open, send, enter, comment, render, remove } = setup();
    await open();
    enter('Keep my draft');
    expect(send.disabled).toBe(false);
    window.dispatchEvent(new Event('offline'));
    fixture.detectChanges();
    expect(remove).toHaveBeenCalledWith('widget');
    expect(send.disabled).toBe(true);
    expect(send.textContent).toContain('Waiting for connection');
    window.dispatchEvent(new Event('online'));
    fixture.detectChanges();
    expect(send.textContent).toContain('Running security check');
    expect(send.disabled).toBe(true);
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    fixture.detectChanges();
    expect(comment.value).toBe('Keep my draft');
    expect(send.disabled).toBe(false);
    expect(send.textContent).toContain('Send feedback');
  });

  it('keeps a valid check if the connection returns before the widget is removed', async () => {
    const { fixture, open, send, enter } = setup();
    await open();
    enter('Keep my draft');
    window.dispatchEvent(new Event('offline'));
    window.dispatchEvent(new Event('online'));
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
    expect(send.textContent).toContain('Send feedback');
  });

  it('loads verification on demand and accepts a comment or a rating', async () => {
    const { fixture, dialog, open, send, stars, enter, request, render } = setup();
    expect(request).not.toHaveBeenCalled();
    await open();
    const options = render.mock.calls[0][1];
    expect(options).toMatchObject({
      sitekey: 'public',
      action: 'feedback',
      'response-field': false,
    });
    expect(options).not.toHaveProperty('size');
    expect(options).not.toHaveProperty('appearance');
    expect(dialog.querySelector('a[href="/privacy"]')?.getAttribute('target')).toBe('_blank');
    expect(stars).toHaveLength(5);
    enter('  ');
    expect(send.disabled).toBe(true);
    stars[4].click();
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
    dialog.querySelector<HTMLButtonElement>('[aria-label="Clear rating"]')!.click();
    fixture.detectChanges();
    expect(send.disabled).toBe(true);
    enter('A small suggestion');
    expect(send.disabled).toBe(false);
    options['expired-callback']();
    fixture.detectChanges();
    expect(send.disabled).toBe(true);
    expect(send.textContent).toContain('Running security check');
    options.callback('refreshed-token');
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
    expect(send.textContent).toContain('Send feedback');
  });

  it('replaces progress with a retry if the iframe never responds', async () => {
    vi.useFakeTimers();
    const { fixture, open, dialog, render, remove, enter, comment, send } = setup();
    render.mockImplementationOnce(() => 'stalled');
    await open();
    enter('Keep this draft');
    expect(send.disabled).toBe(true);
    expect(send.textContent).toContain('Running security check');
    vi.advanceTimersByTime(20000);
    fixture.detectChanges();
    expect(dialog.querySelector('[role="alert"]')).toBeTruthy();
    expect(send.textContent).toContain('Send feedback');
    dialog.querySelector<HTMLButtonElement>('app-feedback-verification button')!.click();
    fixture.detectChanges();
    expect(send.textContent).toContain('Running security check');
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    fixture.detectChanges();
    expect(remove).toHaveBeenCalledWith('stalled');
    expect(comment.value).toBe('Keep this draft');
    expect(send.disabled).toBe(false);
    render.mock.calls[0][1]['expired-callback']();
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
  });

  it('disables submission on unsupported browsers even if a late token arrives', async () => {
    const { fixture, open, dialog, render, send, enter } = setup();
    render.mockImplementationOnce(() => 'unsupported');
    await open();
    enter('A comment');
    const options = render.mock.calls[0][1];
    options['unsupported-callback']();
    options.callback('late-token');
    fixture.detectChanges();
    expect(dialog.querySelector('[role="alert"]')).toBeTruthy();
    expect(send.disabled).toBe(true);
    expect(send.textContent).toContain('Send feedback');
  });

  it('keeps the draft and waits for Retry-After before requesting another token', async () => {
    vi.useFakeTimers();
    const { fixture, open, dialog, render, request, enter, comment, send } = setup();
    await open();
    enter('Keep my comment');
    request.mockResolvedValueOnce(
      new Response('<html>Rate limited</html>', { status: 429, headers: { 'Retry-After': '8' } }),
    );
    send.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(dialog.textContent).toContain('Too many attempts');
    });
    vi.advanceTimersByTime(7000);
    fixture.detectChanges();
    expect(send.disabled).toBe(true);
    expect(send.textContent).toContain('Send feedback');
    expect(request).toHaveBeenCalledTimes(2);
    expect(comment.value).toBe('Keep my comment');
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(send.textContent).toContain('Running security check');
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
    expect(request.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1);
  });

  it('preserves the draft, refreshes the token and reuses the request ID after a failure', async () => {
    const { fixture, open, dialog, request, render, remove, stars, enter, comment, send } = setup();
    await open();
    stars[2].click();
    enter('  More examples, please.  ');
    request.mockRejectedValueOnce(new Error('Lost response'));
    send.click();
    send.click();
    fixture.detectChanges();
    expect(send.textContent).toContain('Sending…');
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    fixture.detectChanges();
    expect(dialog.querySelector('[role="alert"]')).toBeTruthy();
    expect(comment.value).toBe('  More examples, please.  ');
    expect(stars[2].checked).toBe(true);
    expect(send.disabled).toBe(false);
    expect(remove).toHaveBeenCalledWith('widget');
    send.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(dialog.textContent).toContain('Feedback sent');
    });
    const posts = request.mock.calls
      .filter(([, init]) => init?.method === 'POST')
      .map(([, init]) => JSON.parse(String(init?.body)));
    expect(posts).toHaveLength(2);
    expect(posts[0]).toMatchObject({
      rating: 3,
      message: 'More examples, please.',
      page: location.pathname,
    });
    expect(posts[1].id).toBe(posts[0].id);
    expect(posts[1].token).not.toBe(posts[0].token);
  });
});
