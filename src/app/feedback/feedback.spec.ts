import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudyState } from '../study/study-state';
import { Feedback } from './feedback';
import type { Turnstile } from './feedback-verification';

describe('Feedback', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function setup() {
    TestBed.overrideProvider(StudyState, { useValue: { dark: () => false } });
    const render = vi.fn<Turnstile['render']>((_element, options) => {
      options.callback(crypto.randomUUID());
      return 'widget';
    });
    const remove = vi.fn();
    vi.stubGlobal('turnstile', { render, remove });
    const request = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'POST' ? Response.json({ ok: true }) : Response.json({ siteKey: 'public' }),
    );
    const submissions = () =>
      request.mock.calls
        .filter(([, init]) => init?.method === 'POST')
        .map(([, init]) => JSON.parse(String(init?.body)));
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
    const show = () => {
      trigger.click();
      fixture.detectChanges();
    };
    const open = async () => {
      show();
      await vi.waitFor(() => expect(render).toHaveBeenCalledOnce());
      fixture.detectChanges();
    };
    return {
      fixture,
      dialog,
      show,
      open,
      send,
      stars,
      comment,
      enter,
      request,
      render,
      remove,
      submissions,
    };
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
      appearance: 'interaction-only',
      size: 'compact',
      retry: 'auto',
    });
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

  it('accepts a slow security check until the visitor starts a new attempt', async () => {
    vi.useFakeTimers();
    const { fixture, open, dialog, render, enter, send } = setup();
    render.mockImplementationOnce(() => 'slow');
    await open();
    enter('A suggestion');
    vi.advanceTimersByTime(21000);
    fixture.detectChanges();
    expect(dialog.textContent).toContain('taking longer');
    expect(send.disabled).toBe(true);
    render.mock.calls[0][1].callback('late-token');
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
    expect(dialog.querySelector('[role="alert"]')).toBeNull();
  });

  it('lets Turnstile recover from a transient failure without submitting automatically', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fixture, open, dialog, render, enter, submissions, send } = setup();
    render.mockImplementationOnce(() => 'retrying');
    await open();
    enter('Keep my feedback');
    const widget = render.mock.calls[0][1];
    expect(widget['error-callback']('600010')).toBe(false);
    fixture.detectChanges();
    expect(send.disabled).toBe(true);
    expect(send.textContent).toContain('Running security check');
    expect(dialog.querySelector('[role="alert"]')).toBeNull();
    widget.callback('recovered-token');
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
    expect(submissions()).toHaveLength(0);
    send.click();
    expect(submissions()[0]).toMatchObject({
      token: 'recovered-token',
      message: 'Keep my feedback',
    });
  });

  it('stops repeated widget failures and ignores callbacks from the removed widget', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fixture, open, dialog, render, remove, enter, send } = setup();
    await open();
    enter('A comment');
    const widget = render.mock.calls[0][1];
    expect(widget['error-callback']('200500')).toBe(false);
    fixture.detectChanges();
    expect(send.disabled).toBe(true);
    expect(widget['error-callback']('200500')).toBe(true);
    widget.callback('stale-token');
    fixture.detectChanges();
    expect(remove).toHaveBeenCalledOnce();
    expect(dialog.textContent).toContain('challenges.cloudflare.com');
    expect(send.disabled).toBe(true);
  });

  it('reports an unauthorized hostname without waiting for a retry', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fixture, open, dialog, render, enter, send } = setup();
    await open();
    enter('A comment');
    expect(render.mock.calls[0][1]['error-callback']('110200')).toBe(true);
    fixture.detectChanges();
    expect(dialog.textContent).toContain('isn’t configured for this site');
    expect(send.disabled).toBe(true);
  });

  it('gives a managed challenge room and time to complete', async () => {
    vi.useFakeTimers();
    const { fixture, open, dialog, render, enter, send } = setup();
    render.mockImplementationOnce(() => 'managed');
    await open();
    enter('A comment');
    const widget = render.mock.calls[0][1];
    widget['before-interactive-callback']();
    vi.advanceTimersByTime(30000);
    fixture.detectChanges();
    expect(dialog.querySelector('app-feedback-verification > div')?.classList).not.toContain(
      'absolute',
    );
    expect(dialog.querySelector('[role="alert"]')).toBeNull();
    expect(send.textContent).toContain('Complete security check');
    expect(send.disabled).toBe(true);
    widget['after-interactive-callback']();
    widget.callback('valid-token');
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
  });

  it('offers another check for a blank token instead of waiting indefinitely', async () => {
    const { fixture, open, dialog, render, enter, send } = setup();
    render.mockImplementationOnce(() => 'invalid');
    await open();
    enter('A comment');
    render.mock.calls[0][1].callback('  ');
    fixture.detectChanges();
    expect(send.disabled).toBe(true);
    expect(dialog.textContent).toContain('Try again');
    expect(send.textContent).not.toContain('Running security check');
  });

  it('distinguishes a missing feedback endpoint from a widget error and can retry', async () => {
    const { fixture, show, dialog, request, render, enter, send } = setup();
    request.mockResolvedValueOnce(new Response('<html>App shell</html>'));
    show();
    enter('My feedback');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(dialog.textContent).toContain('feedback service is unavailable');
    });
    expect(render).not.toHaveBeenCalled();
    expect(send.disabled).toBe(true);
    dialog.querySelector<HTMLButtonElement>('app-feedback-verification button')!.click();
    await vi.waitFor(() => expect(render).toHaveBeenCalledOnce());
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
  });

  it('can reload a blocked Turnstile script and verify the existing draft', async () => {
    const { fixture, show, dialog, render, remove, enter, send } = setup();
    vi.stubGlobal('turnstile', undefined);
    show();
    enter('A comment');
    const script = await vi.waitFor(() => {
      const tag = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com"]',
      );
      expect(tag).toBeTruthy();
      return tag!;
    });
    script.dispatchEvent(new Event('error'));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(dialog.textContent).toContain('challenges.cloudflare.com');
    });
    expect(script.isConnected).toBe(false);
    expect(send.disabled).toBe(true);
    vi.stubGlobal('turnstile', { render, remove });
    dialog.querySelector<HTMLButtonElement>('app-feedback-verification button')!.click();
    await vi.waitFor(() => expect(render).toHaveBeenCalledOnce());
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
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

  it.each([
    ['8', 8000],
    ['120', 120000],
    ['Wed, 16 Dec 2026 00:02:00 GMT', 120000],
    ['invalid', 60000],
    [null, 60000],
  ] as const)('keeps the draft and respects Retry-After %s', async (header, delay) => {
    vi.useFakeTimers();
    const { fixture, open, dialog, render, request, enter, comment, send, submissions } = setup();
    await open();
    enter('Keep my comment');
    vi.setSystemTime(new Date('2026-12-16T00:00:00Z'));
    request.mockResolvedValueOnce(
      new Response('<html>Rate limited</html>', {
        status: 429,
        headers: header ? { 'Retry-After': header } : {},
      }),
    );
    send.click();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(dialog.textContent).toContain('Too many attempts');
    vi.advanceTimersByTime(delay - 1);
    fixture.detectChanges();
    expect(dialog.textContent).toContain('Too many attempts');
    expect(send.disabled).toBe(true);
    expect(send.textContent).toContain('Send feedback');
    expect(request).toHaveBeenCalledTimes(2);
    expect(comment.value).toBe('Keep my comment');
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(send.textContent).toContain('Running security check');
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
    expect(submissions()).toHaveLength(1);
  });

  it('refreshes a spent token even if the cooldown ends before the form renders', async () => {
    vi.useFakeTimers();
    const { fixture, open, request, render, enter, send } = setup();
    await open();
    enter('Keep my feedback');
    request.mockResolvedValueOnce(
      new Response(null, { status: 429, headers: { 'Retry-After': '0' } }),
    );
    send.click();
    await vi.advanceTimersByTimeAsync(1);
    fixture.detectChanges();
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    fixture.detectChanges();
    expect(send.disabled).toBe(false);
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('waits for an open, online dialog to verify again after a cooldown', async () => {
    vi.useFakeTimers();
    const { fixture, open, show, dialog, request, render, enter, comment, send, submissions } =
      setup();
    await open();
    enter('Keep my feedback');
    request.mockResolvedValueOnce(
      new Response(null, { status: 429, headers: { 'Retry-After': '8' } }),
    );
    send.click();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(dialog.textContent).toContain('Too many attempts');

    dialog.open = false;
    dialog.dispatchEvent(new Event('close'));
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(8000);
    fixture.detectChanges();
    expect(request).toHaveBeenCalledTimes(2);
    window.dispatchEvent(new Event('offline'));
    show();
    expect(send.textContent).toContain('Waiting for connection');
    expect(request).toHaveBeenCalledTimes(2);

    window.dispatchEvent(new Event('online'));
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(render).toHaveBeenCalledTimes(2);
    expect(comment.value).toBe('Keep my feedback');
    expect(send.disabled).toBe(false);
    expect(submissions()).toHaveLength(1);
  });

  it('opens a fresh form if a submission succeeds while the dialog is closed', async () => {
    const { fixture, open, show, dialog, request, render, enter, send, stars, comment } = setup();
    await open();
    stars[2].click();
    enter('My feedback');
    let finishPost!: (response: Response) => void;
    request.mockReturnValueOnce(new Promise((resolve) => (finishPost = resolve)));
    send.click();
    dialog.open = false;
    dialog.dispatchEvent(new Event('close'));
    fixture.detectChanges();
    finishPost(Response.json({ ok: true }));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(comment.value).toBe('');
    });
    show();
    expect(dialog.textContent).toContain('Share feedback');
    expect(stars[2].checked).toBe(false);
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    enter('Another suggestion');
    expect(send.disabled).toBe(false);
  });

  it('keeps the new check when a previous submission fails after reconnecting', async () => {
    const { fixture, open, dialog, request, render, enter, send } = setup();
    await open();
    enter('My feedback');
    let finishPost!: (response: Response) => void;
    request.mockReturnValueOnce(new Promise((resolve) => (finishPost = resolve)));
    send.click();
    window.dispatchEvent(new Event('offline'));
    fixture.detectChanges();
    window.dispatchEvent(new Event('online'));
    fixture.detectChanges();
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    finishPost(Response.json({ ok: false }, { status: 403 }));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(dialog.querySelector('[role="alert"]')).toBeTruthy();
    });
    expect(request).toHaveBeenCalledTimes(3);
    expect(send.disabled).toBe(false);
  });

  it('creates a new request ID when the visitor edits an unconfirmed submission', async () => {
    const { fixture, open, dialog, request, render, enter, send, submissions } = setup();
    await open();
    enter('Original draft');
    request.mockResolvedValueOnce(Response.json({ ok: false }));
    send.click();
    await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(2));
    fixture.detectChanges();
    expect(dialog.querySelector('[role="alert"]')?.textContent).toContain('couldn’t be confirmed');

    enter('Edited draft');
    send.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(dialog.textContent).toContain('Feedback sent');
    });
    const [original, edited] = submissions();
    expect(edited.message).toBe('Edited draft');
    expect(edited.id).not.toBe(original.id);
  });

  it.each([
    ['a network error', () => Promise.reject(new Error('Lost connection'))],
    ['a rate limit', async () => new Response(null, { status: 429 })],
  ] as const)(
    'does not restart verification if %s arrives after destruction',
    async (_reason, response) => {
      vi.useFakeTimers();
      const { fixture, open, request, enter, send } = setup();
      await open();
      enter('A suggestion');
      request.mockImplementationOnce(response);
      send.click();
      fixture.destroy();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(request).toHaveBeenCalledTimes(2);
    },
  );

  it('preserves the draft, refreshes the token and reuses the request ID after a failure', async () => {
    const {
      fixture,
      open,
      dialog,
      request,
      render,
      remove,
      stars,
      enter,
      comment,
      send,
      submissions,
    } = setup();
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
    const posts = submissions();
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
