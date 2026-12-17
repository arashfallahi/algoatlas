import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { within } from '@testing-library/dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from './app.routes';
import { findTopic, loadDetails } from './catalog/catalog';

describe('App routing', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem('algo-atlas.study.v1');
    delete document.documentElement.dataset['theme'];
    document.title = '';
  });

  it('loads details only when entering a lesson and reuses them for query changes', async () => {
    // Let the real imports run so the resolver still has to supply usable component inputs.
    const sorting = vi.spyOn(findTopic('sorting')!, 'load');
    const graphs = vi.spyOn(findTopic('graphs')!, 'load');
    const harness = await RouterTestingHarness.create('/topics/sorting');
    expect(sorting).not.toHaveBeenCalled();

    await harness.navigateByUrl('/lessons/merge-sort');
    expect(sorting).toHaveBeenCalledOnce();
    expect(harness.routeNativeElement?.querySelector('pre')?.textContent).toContain('mergeSort');

    await harness.navigateByUrl('/lessons/merge-sort?q=sort');
    expect(sorting).toHaveBeenCalledOnce();
    expect(graphs).not.toHaveBeenCalled();
  });

  it('loads topic details on deep links and refreshes the same component on navigation', async () => {
    const harness = await RouterTestingHarness.create('/lessons/bubble-sort');
    const initialPage = harness.routeNativeElement;
    const tips = () =>
      Array.from(harness.routeNativeElement!.querySelectorAll('aside li'), (li) => li.textContent);
    expect(harness.routeNativeElement?.querySelector('pre')?.textContent).toContain('bubbleSort');
    expect(tips()).toEqual((await loadDetails('bubble-sort')).tips);
    await harness.navigateByUrl('/lessons/breadth-first-search');
    expect(harness.routeNativeElement).toBe(initialPage);
    expect(document.title).toBe('Breadth-First Search · AlgoAtlas');
    expect(harness.routeNativeElement?.querySelector('pre')?.textContent).toContain('function bfs');
    expect(tips()).toEqual((await loadDetails('breadth-first-search')).tips);
  });

  it.each(['/topics/missing', '/lessons/missing', '/playground/missing', '/unknown/path'])(
    'redirects %s to the library',
    async (url) => {
      const harness = await RouterTestingHarness.create(url);
      expect(TestBed.inject(Router).url).toBe('/');
      expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe(
        'Algorithm Library',
      );
    },
  );

  it('opens About directly with the owner, email and a way back to the library', async () => {
    const harness = await RouterTestingHarness.create('/about');
    const page = within(harness.routeNativeElement!);
    expect(document.title).toBe('About AlgoAtlas');
    expect(page.getByRole('heading', { name: 'About AlgoAtlas', level: 1 })).toBeTruthy();
    const href = (name: string) => page.getByRole('link', { name }).getAttribute('href');
    expect(href('Arash Fallahi')).toBe('https://arashfallahi.com');
    expect(href('me@arashfallahi.com')).toBe('mailto:me@arashfallahi.com');
    expect(href('Explore the library')).toBe('/');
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
