import { expect, test } from '@playwright/test';

// The DSN comes from the server environment through /runtime-config.js, as in the
// Docker image. Only a real browser shows whether tracking starts after that script.
test('an unhandled browser error reaches the tracker set at run time', async ({
  page,
}) => {
  const sent: string[] = [];
  await page.route('https://sentry.invalid/**', async (route) => {
    sent.push(route.request().postData() ?? '');
    await route.fulfill({ json: {} });
  });
  await page.goto('/');

  // The SDK loads after hydration, so throw until one error is reported.
  await expect(async () => {
    await page.evaluate(() => {
      setTimeout(() => {
        throw new Error('storefront boom');
      }, 0);
    });
    expect(sent.join('\n')).toContain('storefront boom');
  }).toPass({ timeout: 20_000 });
});
