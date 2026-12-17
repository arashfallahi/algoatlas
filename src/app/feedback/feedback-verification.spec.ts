import { TestBed } from '@angular/core/testing';
import { within } from '@testing-library/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StudyState } from '../study/study-state';
import { FeedbackVerification, type Turnstile } from './feedback-verification';

describe('FeedbackVerification', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    TestBed.overrideProvider(StudyState, { useValue: { dark: () => true } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function setup() {
    const request = vi.fn<typeof fetch>(async () => Response.json({ siteKey: ' public-key ' }));
    const render = vi.fn<Turnstile['render']>().mockReturnValue('widget');
    const remove = vi.fn<Turnstile['remove']>();
    vi.stubGlobal('fetch', request);
    vi.stubGlobal('turnstile', { render, remove });
    const fixture = TestBed.createComponent(FeedbackVerification);
    const view = within(fixture.nativeElement);
    const check = fixture.componentInstance;
    const start = async () => {
      fixture.detectChanges();
      // afterNextRender starts a fetch. Let its promises settle without advancing the timeout.
      await vi.advanceTimersByTimeAsync(0);
      fixture.detectChanges();
    };
    return { fixture, view, check, start, request, render, remove };
  }

  it('uses the study theme and consumes each verification token at most once', async () => {
    const { start, check, render, remove } = setup();
    await start();
    const options = render.mock.calls[0][1];
    expect(options).toMatchObject({ theme: 'dark', sitekey: 'public-key' });
    expect(check.takeToken()).toBe('');
    options.callback('one-use-token');
    expect(check.takeToken()).toBe('one-use-token');
    expect(remove).toHaveBeenCalledWith('widget');
    options.callback('late-token');
    expect(check.takeToken()).toBe('');
    expect(check.status()).toBe('checking');
  });

  it('ignores a stale configuration response when a newer check is ready', async () => {
    const { start, check, request, render } = setup();
    let respond!: (response: Response) => void;
    request.mockReturnValueOnce(new Promise((resolve) => (respond = resolve)));
    await start();
    expect(render).not.toHaveBeenCalled();

    await check.verify();
    render.mock.calls[0][1].callback('fresh-token');
    respond(new Response(null, { status: 503 }));
    await vi.advanceTimersByTimeAsync(0);
    expect(check.takeToken()).toBe('fresh-token');
  });

  it('removes a stalled widget on destruction and ignores its callbacks and deadline', async () => {
    const { fixture, start, check, render, remove } = setup();
    await start();
    const options = render.mock.calls[0][1];
    fixture.destroy();
    expect(remove).toHaveBeenCalledWith('widget');
    options.callback('too-late');
    vi.advanceTimersByTime(20_000);
    expect(check.status()).toBe('checking');
    expect(check.takeToken()).toBe('');
  });

  it.each([
    ['unconfigured endpoint', async () => new Response(null, { status: 503 }), 'isn’t configured'],
    ['blank site key', async () => Response.json({ siteKey: '  ' }), 'unavailable'],
    ['upstream failure', async () => new Response(null, { status: 502 }), 'Couldn’t reach'],
    ['network failure', () => Promise.reject(new TypeError('offline')), 'Couldn’t reach'],
  ] as const)(
    'reports the error for %s without creating a widget',
    async (_reason, response, message) => {
      const { start, request, render, view } = setup();
      request.mockImplementationOnce(response);
      await start();
      expect(view.getByRole('alert').textContent).toContain(message);
      expect(render).not.toHaveBeenCalled();
    },
  );

  it('replaces a stalled script after twelve seconds and rejects a load without the API', async () => {
    const { fixture, start, render, remove, view } = setup();
    vi.stubGlobal('turnstile', undefined);
    await start();
    const findScript = () =>
      document.head.querySelector('script[src*="challenges.cloudflare.com"]');
    const script = findScript();
    vi.advanceTimersByTime(11_999);
    expect(script?.isConnected).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    fixture.detectChanges();
    expect(script?.isConnected).toBe(false);
    expect(view.getByRole('alert').textContent).toContain('Couldn’t load');

    // Keep the API absent until the retry really inserts another script.
    view.getByRole('button', { name: 'Try again' }).click();
    await vi.advanceTimersByTimeAsync(0);
    const replacement = findScript();
    expect(replacement).not.toBe(script);
    expect(replacement?.isConnected).toBe(true);
    replacement!.dispatchEvent(new Event('load'));
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(replacement?.isConnected).toBe(false);
    expect(view.getByRole('alert').textContent).toContain('Couldn’t load');
    expect(render).not.toHaveBeenCalled();

    vi.stubGlobal('turnstile', { render, remove });
    view.getByRole('button', { name: 'Try again' }).click();
    await vi.advanceTimersByTimeAsync(0);
    expect(render).toHaveBeenCalledOnce();
  });

  it('lets the visitor recover when the provider throws during widget creation', async () => {
    const { fixture, start, render, remove, view, check } = setup();
    render.mockImplementationOnce(() => {
      throw new Error('Widget unavailable');
    });
    await start();
    expect(view.getByRole('alert').textContent).toContain('security check failed');
    expect(remove).not.toHaveBeenCalled();

    view.getByRole('button', { name: 'Try again' }).click();
    await vi.advanceTimersByTimeAsync(0);
    render.mock.calls[1][1].callback('new-token');
    fixture.detectChanges();
    expect(view.queryByRole('alert')).toBeNull();
    expect(check.takeToken()).toBe('new-token');
  });

  it('keeps a token that arrives before the provider reports the end of interaction', async () => {
    const { start, render, check } = setup();
    await start();
    const widget = render.mock.calls[0][1];
    widget['before-interactive-callback']();
    widget.callback('completed');
    widget['after-interactive-callback']();
    vi.advanceTimersByTime(20_000);
    expect(check.takeToken()).toBe('completed');
  });

  it('cleans up a widget that timed out synchronously before render returned its ID', async () => {
    const { start, render, remove, view } = setup();
    render.mockImplementationOnce((_container, options) => {
      options['timeout-callback']();
      return 'expired';
    });
    await start();
    expect(remove).toHaveBeenCalledWith('expired');
    expect(view.getByRole('alert').textContent).toContain('timed out');
  });
});
