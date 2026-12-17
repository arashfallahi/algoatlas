import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { within } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';
import { StudyState } from '../study/study-state';

async function openLibrary(url: string) {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const harness = await RouterTestingHarness.create(url);
  // Scope queries to the outlet's host so they follow navigation between views.
  const page = within(harness.fixture.nativeElement);
  return { harness, page, user: userEvent.setup(), router: TestBed.inject(Router) };
}

describe('Browsing the library', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem('algo-atlas.study.v1');
    delete document.documentElement.dataset['theme'];
    document.title = '';
  });

  it('resets pagination when the sort order changes and keeps the selected layout', async () => {
    const { harness, page, user } = await openLibrary('/');
    await user.click(page.getByRole('button', { name: 'List view' }));
    expect(page.getAllByRole('article')).toHaveLength(12);
    await user.click(page.getByRole('button', { name: 'Show more' }));
    await harness.fixture.whenStable();
    expect(page.getAllByRole('article')).toHaveLength(24);

    await user.selectOptions(page.getByRole('combobox', { name: 'Sort order' }), 'Hardest first');
    await harness.fixture.whenStable();
    const cards = page.getAllByRole('article');
    expect(cards).toHaveLength(12);
    expect(within(cards[0]).getByText('Hard')).toBeTruthy();
    expect(page.getByRole('button', { name: 'List view', pressed: true })).toBeTruthy();
    expect(page.getByRole('button', { name: 'Grid view', pressed: false })).toBeTruthy();
  });

  it('clears a topic’s difficulty filter when Angular reuses the view for another topic', async () => {
    const { harness, page, user } = await openLibrary('/topics/sorting');
    const difficulty = page.getByRole('combobox', { name: 'Difficulty' });
    await user.selectOptions(difficulty, 'Easy');
    await harness.fixture.whenStable();
    expect(page.queryByRole('link', { name: 'Merge Sort' })).toBeNull();
    expect(page.getByRole('link', { name: 'Bubble Sort' })).toBeTruthy();

    await harness.navigateByUrl('/topics/graphs');
    expect(page.getByRole('heading', { name: 'Graphs' })).toBeTruthy();
    expect(page.getByDisplayValue('All difficulties')).toBe(difficulty);
    expect(page.getByRole('link', { name: 'Topological Sort' })).toBeTruthy();
  });

  it('clears both query and difficulty without leaving the current topic', async () => {
    const { harness, page, user, router } = await openLibrary('/topics/sorting?q=bubble');
    await user.selectOptions(page.getByRole('combobox', { name: 'Difficulty' }), 'Medium');
    await harness.fixture.whenStable();
    expect(page.getByRole('heading', { name: 'No matching algorithms' })).toBeTruthy();
    expect(page.queryByRole('button', { name: 'Random lesson' })).toBeNull();

    await user.click(page.getByRole('button', { name: 'Clear filters' }));
    await harness.fixture.whenStable();
    expect(router.url).toBe('/topics/sorting');
    expect(page.getByRole('link', { name: 'Bubble Sort' })).toBeTruthy();
    expect(page.getByRole('link', { name: 'Merge Sort' })).toBeTruthy();
  });

  it('filters completed cards without filtering the overall topic counts', async () => {
    const { harness, page, user } = await openLibrary('/progress');
    const study = TestBed.inject(StudyState);
    for (const id of ['bubble-sort', 'merge-sort', 'breadth-first-search']) {
      study.toggle('completed', id);
    }
    await harness.fixture.whenStable();
    expect(page.getByRole('heading', { name: 'Completed 3' })).toBeTruthy();

    await user.selectOptions(page.getByRole('combobox', { name: 'Difficulty' }), 'Medium');
    await harness.fixture.whenStable();
    expect(page.getByRole('heading', { name: 'Completed 1' })).toBeTruthy();
    const card = within(page.getByRole('article'));
    expect(card.getByRole('link', { name: 'Merge Sort' })).toBeTruthy();
    expect(card.getByText('Completed')).toBeTruthy();
    expect(page.getByRole('link', { name: /Sorting 2 \/ \d+/ })).toBeTruthy();
    expect(page.getByRole('link', { name: /Graphs 1 \/ \d+/ })).toBeTruthy();
  });

  it.each([
    [0, '/lessons/breadth-first-search'],
    [0.999, '/lessons/depth-first-search'],
  ] as const)(
    'picks a random lesson from the first query’s matches for draw %s',
    async (draw, url) => {
      const { harness, page, user, router } = await openLibrary('/topics/graphs?q=first&q=merge');
      expect(page.getAllByRole('article')).toHaveLength(2);
      vi.spyOn(Math, 'random').mockReturnValue(draw);
      await user.click(page.getByRole('button', { name: 'Random lesson' }));
      await harness.fixture.whenStable();
      expect(router.url).toBe(url);
    },
  );

  it('saves a lesson without following its link and immediately removes it from bookmarks', async () => {
    const { harness, page, user, router } = await openLibrary('/?q=bfs');
    const name = 'Bookmark Breadth-First Search';
    await user.click(page.getByRole('button', { name, pressed: false }));
    await harness.fixture.whenStable();
    expect(router.url).toBe('/?q=bfs');

    await harness.navigateByUrl('/bookmarks');
    expect(page.getAllByRole('article')).toHaveLength(1);
    await user.click(page.getByRole('button', { name, pressed: true }));
    await harness.fixture.whenStable();
    expect(page.queryByRole('article')).toBeNull();
    expect(page.getByRole('link', { name: 'Browse the library' }).getAttribute('href')).toBe('/');
  });
});
