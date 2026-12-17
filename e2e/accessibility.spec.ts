import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function checkAccessibility(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  expect(overflow, 'Horizontal page overflow in pixels').toBe(0);

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    results.violations.map(({ id, nodes }) => ({
      id,
      failures: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    })),
  ).toEqual([]);
}

for (const { width, dark } of [
  { width: 1280, dark: false },
  { width: 320, dark: true },
]) {
  test(`library at ${width}px in the ${dark ? 'dark' : 'light'} theme`, async ({ page }) => {
    // axe checks the entire rendered page, including contrast across every card.
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('slider', { name: 'Demo step' })).toBeVisible();

    if (dark) {
      await page.getByRole('button', { name: 'Use dark theme' }).click();
      await page.reload();
      await expect(page.getByRole('button', { name: 'Use light theme' })).toBeVisible();
      await expect(page.getByRole('slider', { name: 'Demo step' })).toBeVisible();
    }

    await checkAccessibility(page);
  });
}

test('the About puzzle opens by keyboard and leads to the matching lesson', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await footer.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL('/about');
  await expect(page.getByRole('heading', { name: 'About AlgoAtlas' })).toBeVisible();
  const answer = page.getByText('Check your answer', { exact: true });
  const lesson = page.getByRole('link', { name: 'See the full lesson' });
  await expect(lesson).toBeHidden();
  await checkAccessibility(page);

  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByRole('button', { name: 'Use dark theme' }).click();
  await answer.press('Enter');
  await expect(page.getByText(/The 8 is fourth/)).toBeVisible();
  await expect(lesson).toBeVisible();
  await checkAccessibility(page);
  await lesson.click();
  await expect(page).toHaveURL('/lessons/binary-search');
  await expect(page.getByRole('heading', { name: 'Binary Search', level: 1 })).toBeVisible();
});

test('a narrow lesson supports keyboard access to the explanation and code', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const lesson = '/lessons/binary-search-on-answer?q=binary';
  await page.goto(lesson);
  await expect(page.getByRole('slider', { name: 'Demo step' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to lessons' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(lesson + '#content');
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByText('How to read Big O', { exact: true }).press('Enter');
  await expect(page.getByText(/Big O gives an upper bound/)).toBeVisible();
  await checkAccessibility(page);

  // The reader can scroll the long implementation without moving the whole page.
  await page.getByRole('button', { name: 'Copy code' }).focus();
  await page.keyboard.press('Tab');
  const code = page.getByLabel('TypeScript implementation');
  await expect(code).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => code.evaluate((block) => block.scrollLeft)).toBeGreaterThan(0);
});

test('the feedback dialog keeps keyboard input and restores focus on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.route('**/api/feedback', (route) => route.fulfill({ status: 503 }));
  await page.goto('/privacy');
  const open = page.getByRole('button', { name: 'Feedback' });
  await open.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Share feedback' });
  await expect(dialog.getByRole('alert')).toContainText('isn’t configured');
  await expect(dialog.getByRole('button', { name: 'Close feedback' })).toBeFocused();
  const comment = dialog.getByRole('textbox', { name: 'Comment' });
  await comment.press('/');
  await expect(comment).toHaveValue('/');
  await checkAccessibility(page);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await open.press('Enter');
  await expect(comment).toHaveValue('/');
});

test('the mobile drawer restores focus on Escape and closes on navigation', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/');
  const open = page.getByRole('button', { name: 'Open navigation' });
  const drawer = page.getByRole('dialog', { name: 'Navigation' });
  await open.press('Enter');
  await expect(drawer.getByRole('button', { name: 'Close navigation' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await drawer.getByRole('link', { name: /Sorting/ }).click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(/\/topics\/sorting$/);
  await expect(page.getByRole('heading', { name: 'Sorting', exact: true })).toBeVisible();
});
