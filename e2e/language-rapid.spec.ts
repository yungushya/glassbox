import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const PAUSES = [0, 40, 120, 0, 250, 20, 0, 90, 400, 10, 60, 0];

test('fast repeated language switches keep the form and the open menu', async ({
  page
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/orders/form');
  await revealAll(page);

  const name = page.locator('input').first();

  await name.fill('Анна Петрова');
  await page.getByRole('button', { name: 'Меню', exact: true }).click();
  await expect(page.locator('#site-menu')).toHaveAttribute(
    'data-collapse',
    'open'
  );

  const link = page.locator('[data-language-pills] a[hreflang]:visible');

  for (const pause of PAUSES) {
    await link.click();
    await page.waitForTimeout(pause);
  }

  await page.waitForTimeout(1200);

  const expectedLang = PAUSES.length % 2 === 0 ? 'ru' : 'en';

  await expect(page.locator('html')).toHaveAttribute('lang', expectedLang);
  await expect(
    page.locator('button[aria-controls="site-menu"]')
  ).toHaveAttribute('aria-expanded', 'true');

  await page.locator('#site-menu button[data-menu-initial-focus]').click();
  await expect(name).toHaveValue('Анна Петрова');
});

test('fast repeated language switches keep desktop state', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/orders/form');
  await revealAll(page);

  const name = page.locator('input').first();

  await name.fill('Анна Петрова');
  await page.evaluate(() => window.scrollTo(0, 300));

  const link = page.locator('header a[hreflang]:visible');

  for (const pause of PAUSES) {
    await link.click();
    await page.waitForTimeout(pause);
  }

  await page.waitForTimeout(1200);
  await expect(name).toHaveValue('Анна Петрова');
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
});
