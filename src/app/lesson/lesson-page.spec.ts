import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { within } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';

async function openLesson() {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const harness = await RouterTestingHarness.create('/lessons/bubble-sort');
  return { harness, page: within(harness.fixture.nativeElement), user: userEvent.setup() };
}

describe('Lesson page', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem('algo-atlas.study.v1');
    delete document.documentElement.dataset['theme'];
    document.title = '';
  });

  it('updates topic progress when a lesson is completed and undone', async () => {
    const { harness, page, user } = await openLesson();
    await user.click(page.getByRole('button', { name: 'Mark complete', pressed: false }));
    await harness.navigateByUrl('/progress');
    expect(page.getByRole('link', { name: /Sorting 1 \/ \d+/ })).toBeTruthy();
    expect(page.getByRole('link', { name: 'Bubble Sort' })).toBeTruthy();

    await harness.navigateByUrl('/lessons/bubble-sort');
    await user.click(page.getByRole('button', { name: 'Completed', pressed: true }));
    await harness.navigateByUrl('/progress');
    expect(page.getByRole('heading', { name: 'Topic progress · 0%' })).toBeTruthy();
    expect(page.getByText('Mark a lesson complete to see it here.')).toBeTruthy();
  });

  it('copies the exact displayed code and resets the action at the end of the topic', async () => {
    const { harness, page, user } = await openLesson();
    // userEvent.setup provides a clipboard scoped to the test document.
    await user.click(page.getByRole('button', { name: 'Copy code' }));
    await harness.fixture.whenStable();
    expect(await navigator.clipboard.readText()).toBe(
      page.getByLabelText('TypeScript implementation').textContent,
    );
    expect(page.getByRole('button', { name: 'Copied' })).toBeTruthy();

    await harness.navigateByUrl('/lessons/radix-sort');
    expect(page.getByRole('button', { name: 'Copy code' })).toBeTruthy();
    expect(page.getByRole('link', { name: 'Back to library' }).getAttribute('href')).toBe('/');
    expect(page.getByRole('link', { name: 'Open playground' }).getAttribute('href')).toBe(
      '/playground/radix-sort',
    );
  });

  it('offers a manual fallback if clipboard access is denied', async () => {
    const { harness, page, user } = await openLesson();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('Denied'));
    await user.click(page.getByRole('button', { name: 'Copy code' }));
    await harness.fixture.whenStable();
    expect(page.getByRole('button', { name: 'Select code to copy manually' })).toBeTruthy();
    expect(page.getByLabelText('TypeScript implementation').tabIndex).toBe(0);
  });

  it.each(['succeeds', 'fails'])(
    'ignores a pending copy that %s after visiting the next lesson',
    async (outcome) => {
      const { harness, page, user } = await openLesson();
      let finish!: () => void;
      const pending = new Promise<void>((resolve, reject) => {
        finish = outcome === 'succeeds' ? resolve : () => reject(new DOMException('Denied'));
      });
      const write = vi.spyOn(navigator.clipboard, 'writeText').mockReturnValueOnce(pending);
      await user.click(page.getByRole('button', { name: 'Copy code' }));
      expect(write).toHaveBeenCalledOnce();
      await user.click(page.getByRole('link', { name: 'Next · Selection Sort' }));
      await harness.fixture.whenStable();
      expect(page.getByRole('heading', { name: 'Selection Sort' })).toBeTruthy();

      finish();
      await Promise.allSettled([pending]);
      await harness.fixture.whenStable();
      expect(page.getByRole('button', { name: 'Copy code' })).toBeTruthy();
    },
  );
});
