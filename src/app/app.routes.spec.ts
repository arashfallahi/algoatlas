import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { routes } from './app.routes';
import { loadDetails } from './catalog/catalog';

describe('App routing', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });
  it('loads topic details on deep links and refreshes the same component on navigation', async () => {
    const harness = await RouterTestingHarness.create('/lessons/bubble-sort');
    const tips = () =>
      Array.from(harness.routeNativeElement!.querySelectorAll('aside li'), (li) => li.textContent);
    expect(harness.routeNativeElement?.querySelector('pre')?.textContent).toContain('bubbleSort');
    expect(tips()).toEqual((await loadDetails('bubble-sort')).tips);
    await harness.navigateByUrl('/lessons/breadth-first-search');
    expect(harness.routeNativeElement?.querySelector('pre')?.textContent).toContain('function bfs');
    expect(tips()).toEqual((await loadDetails('breadth-first-search')).tips);
  });
  it('returns to the library for missing lessons and topics', async () => {
    const harness = await RouterTestingHarness.create();
    for (const url of ['/topics/missing', '/lessons/missing']) {
      await harness.navigateByUrl(url);
      expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(
        'Algorithm Library',
      );
    }
  });
  it('links to Cloudflare’s Turnstile Privacy Addendum from the privacy policy', async () => {
    const harness = await RouterTestingHarness.create('/privacy');
    const policy = harness.routeNativeElement!;
    expect(policy.querySelector('h1')?.textContent).toBe('Privacy policy');
    const link = policy.querySelector<HTMLAnchorElement>(
      'a[href="https://www.cloudflare.com/en-gb/turnstile-privacy-policy/"]',
    );
    expect(link?.textContent).toContain('Turnstile Privacy Addendum');
    expect(link?.target).toBe('_blank');
    expect(link?.textContent).toContain('opens in a new tab');
  });
});
