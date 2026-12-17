import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { within } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { appConfig } from './app.config';

async function openApp(url: string) {
  TestBed.configureTestingModule(appConfig);
  const fixture = TestBed.createComponent(App);
  const router = TestBed.inject(Router);
  await router.navigateByUrl(url);
  await fixture.whenStable();
  return { fixture, router, page: within(fixture.nativeElement), user: userEvent.setup() };
}

describe('Application shell', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem('algo-atlas.study.v1');
    delete document.documentElement.dataset['theme'];
    document.title = '';
  });

  it('uses the keyboard shortcut to search from another page and clears with Escape', async () => {
    const { fixture, router, page, user } = await openApp('/privacy');
    const search = page.getByRole('textbox', { name: 'Search algorithms' });
    await user.keyboard('{Control>}/{/Control}');
    expect(document.activeElement).not.toBe(search);
    await user.keyboard('/');
    expect(document.activeElement).toBe(search);

    await user.keyboard('bfs');
    await fixture.whenStable();
    expect(router.url).toBe('/?q=bfs');
    expect(page.getByRole('link', { name: 'Breadth-First Search' })).toBeTruthy();
    await user.keyboard('{Escape}');
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(page.getByRole('heading', { name: 'Algorithm Library' })).toBeTruthy();
    expect(document.activeElement).toBe(search);
  });

  it('restores a deep-linked search and returns focus after clearing it', async () => {
    const { fixture, page, user, router } = await openApp('/?q=merge%20sort');
    const search = page.getByDisplayValue('merge sort');
    await user.click(page.getByRole('button', { name: 'Clear search' }));
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(document.activeElement).toBe(search);
    expect(page.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('updates the skip link after navigation and keeps the current search in place', async () => {
    const { fixture, router, page, user } = await openApp('/privacy');
    const skip = page.getByRole('link', { name: 'Skip to lessons' });
    expect(skip.getAttribute('href')).toBe('/privacy#content');

    await router.navigateByUrl('/topics/sorting?q=merge');
    await fixture.whenStable();
    expect(skip.getAttribute('href')).toBe('/topics/sorting?q=merge#content');
    await user.click(skip);
    await fixture.whenStable();
    expect(document.activeElement).toBe(page.getByRole('main'));
    expect(router.url).toBe('/topics/sorting?q=merge#content');
    expect(page.getByRole('link', { name: 'Merge Sort' })).toBeTruthy();
  });

  it('announces blocked persistence while keeping theme and sidebar controls usable', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    const { fixture, page, user } = await openApp('/privacy');
    expect(page.getByRole('status').textContent).toContain('Progress will last until you reload');
    await user.click(page.getByRole('button', { name: 'Use dark theme' }));
    await fixture.whenStable();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(page.getByRole('button', { name: 'Use light theme' })).toBeTruthy();
    await user.click(page.getByRole('button', { name: 'Toggle sidebar', expanded: true }));
    await fixture.whenStable();
    expect(page.getByRole('button', { name: 'Toggle sidebar', expanded: false })).toBeTruthy();
  });
});
