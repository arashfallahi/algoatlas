import { expect, test } from '@playwright/test';

test('verification and connection failures preserve the draft until a deliberate submit', async ({
  context,
  page,
}) => {
  let available = false;
  const submissions: unknown[] = [];
  await page.route('**/api/feedback', async (route) => {
    if (route.request().method() === 'POST') {
      submissions.push(route.request().postDataJSON());
      await route.fulfill({ json: { ok: true } });
    } else if (available) {
      await route.fulfill({ json: { siteKey: 'test-site' } });
    } else {
      await route.fulfill({ status: 503 });
    }
  });
  // Simulate the external script while exercising the app's actual widget lifecycle.
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `let verification = 0;
    window.turnstile = {
      render(_container, options) {
        options.callback('test-token-' + ++verification);
        return 'test-widget';
      },
      remove() {}
    };`,
    }),
  );

  await page.goto('/lessons/bubble-sort?private=ignored#section');
  const open = page.getByRole('button', { name: 'Feedback' });
  await open.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('alert')).toContainText('isn’t configured');
  const comment = dialog.getByRole('textbox', { name: 'Comment' });
  await comment.fill('  Please explain early exit.  ');
  await dialog.getByRole('radio', { name: '4 stars' }).press('Space');
  await expect(dialog.getByRole('button', { name: 'Send feedback' })).toBeDisabled();

  available = true;
  await dialog.getByRole('button', { name: 'Try again' }).click();
  const send = dialog.getByRole('button', { name: 'Send feedback' });
  await expect(send).toBeEnabled();

  // The browser fires offline/online events. Reconnecting must start a fresh check.
  await context.setOffline(true);
  await expect(dialog.getByRole('button', { name: 'Waiting for connection' })).toBeDisabled();
  await context.setOffline(false);
  await expect(send).toBeEnabled();
  await expect(comment).toHaveValue('  Please explain early exit.  ');
  expect(submissions).toEqual([]);
  await send.click();
  await expect(dialog.getByRole('heading', { name: 'Feedback sent' })).toBeVisible();
  expect(submissions).toEqual([
    {
      id: expect.any(String),
      message: 'Please explain early exit.',
      page: '/lessons/bubble-sort',
      rating: 4,
      token: 'test-token-2',
    },
  ]);
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(open).toBeFocused();
  await open.click();
  await expect(comment).toHaveValue('');
  await expect(dialog.getByRole('radio', { checked: true })).toHaveCount(0);
});
