import { expect, type Locator, test } from '@playwright/test';

const getTranslate = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).translate);

test('hero link button lifts its face on hover and keeps the shell still', async ({
  page
}) => {
  await page.goto('/');

  const button = page.locator('main a[href="#how"]').first();
  const face = button.locator('[data-button-face], [data-magnet-layer]');

  expect(await getTranslate(face)).toBe('none');

  const before = await button.boundingBox();

  await button.hover();

  await expect.poll(() => getTranslate(face)).not.toBe('none');

  expect(await button.boundingBox()).toEqual(before);
});
