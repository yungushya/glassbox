import { expect, test } from '@playwright/test';

import { canvasColors, isDecorAnimating } from './helpers/decor';
import { enableGlass } from './helpers/glass';

const CANVAS = '#order-dashboard-work [data-decor="texture"] canvas';

test('dashboard texture moves at rest and stops in Glass mode', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/orders/dashboard');
  await page.locator('#order-dashboard-work').scrollIntoViewIfNeeded();
  await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
  await expect.poll(() => canvasColors(page, CANVAS)).toBeGreaterThanOrEqual(2);

  expect(await isDecorAnimating(page, CANVAS)).toBe(true);

  await enableGlass(page);
  await page.waitForTimeout(400);

  expect(await isDecorAnimating(page, CANVAS)).toBe(false);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('dashboard texture is a still frame', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/orders/dashboard');
    await page.locator('#order-dashboard-work').scrollIntoViewIfNeeded();
    await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
    await expect
      .poll(() => canvasColors(page, CANVAS))
      .toBeGreaterThanOrEqual(2);

    expect(await isDecorAnimating(page, CANVAS)).toBe(false);
  });
});
