import { expect, test } from '@playwright/test';

test('a saved and completed lesson survives a new document and can be undone', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('textbox', { name: 'Search algorithms' });
  await expect(search).toBeVisible();
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await search.fill('bubble sort');
  await expect(page.getByRole('heading', { name: 'Search results' })).toBeVisible();
  await page.getByRole('button', { name: 'Bookmark Bubble Sort' }).click();
  await page.getByRole('link', { name: 'Bubble Sort' }).click();
  await expect(page).toHaveURL(/\/lessons\/bubble-sort$/);

  await page.getByRole('button', { name: 'Mark complete' }).click();
  await expect(page.getByRole('button', { name: 'Completed' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.reload();
  await expect(page.getByRole('button', { name: 'Bookmark Bubble Sort' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'My Progress' }).click();
  await expect(page.getByRole('heading', { name: 'Topic progress · 1%' })).toBeVisible();
  await page.getByRole('link', { name: 'Bubble Sort' }).click();
  await page.getByRole('button', { name: 'Completed' }).click();
  await nav.getByRole('link', { name: /Bookmarks/ }).click();
  await page.getByRole('button', { name: 'Bookmark Bubble Sort' }).click();
  await expect(
    page.getByText('Use the bookmark button on a lesson to save it here.'),
  ).toBeVisible();
  await nav.getByRole('link', { name: 'My Progress' }).click();
  await expect(page.getByText('Mark a lesson complete to see it here.')).toBeVisible();
});

test('editing a search keeps a single entry in browser history', async ({ page }) => {
  await page.goto('/topics/sorting');
  await expect(page.getByRole('heading', { name: 'Sorting', exact: true })).toBeVisible();
  const search = page.getByRole('textbox', { name: 'Search algorithms' });
  await search.fill('missing algorithm');
  await expect(page.getByRole('heading', { name: 'No matching algorithms' })).toBeVisible();
  await search.fill('BFS');
  await expect(page).toHaveURL('/?q=BFS');
  await expect(page.getByRole('link', { name: 'Breadth-First Search' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL('/topics/sorting');
  await expect(search).toHaveValue('');
  await page.goForward();
  await expect(search).toHaveValue('BFS');
  await search.press('Escape');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: 'Algorithm Library' })).toBeVisible();
});

test('native range keys navigate a lazy walkthrough and expose its boundaries', async ({
  page,
}) => {
  await page.goto('/lessons/bubble-sort');
  const step = page.getByRole('slider', { name: 'Demo step' });
  const previous = page.getByRole('button', { name: 'Previous step' });
  const next = page.getByRole('button', { name: 'Next step' });

  await expect(previous).toBeDisabled();
  await step.press('ArrowRight');
  await expect(step).toHaveAttribute('aria-valuetext', /^Step 2 of /);
  await expect(page.getByText(/Keep 4 and 7/)).toBeVisible();
  await step.press('End');
  await expect(next).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible();
  await expect(page.getByText(/Sorted! Every value/)).toBeVisible();
  await step.press('Home');
  await expect(step).toHaveValue('0');
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();
});

test('CodeMirror runs an edited example in QuickJS and recovers from an error', async ({
  page,
}) => {
  await page.goto('/playground');
  await expect(page).toHaveURL(/\/playground\/bubble-sort$/);
  const output = page.getByLabel('Example output');
  const sample = '[1,2,3,4,5,6,7,8,9]';
  await expect(output).toHaveText(sample);
  const size = page.getByRole('slider', { name: /Input size/ });
  await expect(size).toHaveAttribute('aria-valuetext', /Size 48, .+ steps/);
  await size.press('Home');
  await expect(size).toHaveAttribute('aria-valuetext', 'Size 8, 36 steps');
  await page.getByRole('button', { name: 'Runtime' }).click();
  await expect(size).toHaveAttribute('aria-valuetext', /Size 8, .+ µs/);

  await page.getByRole('switch', { name: 'Live updates' }).click();
  await page.getByRole('button', { name: 'Example', exact: true }).click();
  const editor = page.getByRole('textbox', { name: 'Example editor' });
  async function run(expression: string) {
    await editor.press('ControlOrMeta+a');
    await page.keyboard.insertText(expression);
    await editor.press('ControlOrMeta+Enter');
  }

  await run('missingExample()');
  await expect(page.getByRole('alert')).toContainText('missingExample');
  await run('bubbleSort([3, -1, 3])');
  await expect(output).toHaveText('[-1,3,3]');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset all' }).click();
  await expect(editor).toContainText('bubbleSort([4, 7, 2');
  await page.getByRole('button', { name: 'Run code' }).click();
  await expect(output).toHaveText(sample);
});
