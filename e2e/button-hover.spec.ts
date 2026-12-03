import { expect, type Locator, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const MAX_LIFTED_BUTTONS = 3;

const getTranslate = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).translate);

test('hero link button lifts on hover', async ({ page }) => {
  await page.goto('/');

  const button = page.locator('main a[href="#how"]').first();

  expect(await getTranslate(button)).toBe('none');

  await button.hover();

  await expect.poll(() => getTranslate(button)).not.toBe('none');
});

test('buttons inside revealed blocks lift on hover on /design', async ({
  page
}) => {
  await page.goto('/design');
  await revealAll(page);

  const buttons = page.locator('main button:not([disabled])');
  const count = await buttons.count();

  expect(count).toBeGreaterThan(0);

  for (let index = 0; index < Math.min(count, MAX_LIFTED_BUTTONS); index += 1) {
    const button = buttons.nth(index);

    await button.scrollIntoViewIfNeeded();
    await button.hover();

    await expect
      .poll(() => getTranslate(button), { message: `button ${index}` })
      .not.toBe('none');
  }
});

test('disabled buttons do not lift on hover', async ({ page }) => {
  await page.goto('/design');
  await revealAll(page);

  const disabled = page.locator('main button[disabled]').first();

  await disabled.scrollIntoViewIfNeeded();
  await disabled.hover({ force: true });

  await expect.poll(() => getTranslate(disabled)).toBe('none');
});
