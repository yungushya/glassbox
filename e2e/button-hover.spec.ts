import { expect, type Locator, test } from '@playwright/test';

const getTranslate = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).translate);

test('hero link button lifts on hover', async ({ page }) => {
  await page.goto('/');

  const button = page.locator('main a[href="#how"]').first();

  expect(await getTranslate(button)).toBe('none');

  await button.hover();

  await expect.poll(() => getTranslate(button)).not.toBe('none');
});
