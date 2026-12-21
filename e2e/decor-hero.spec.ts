import { expect, type Page, test } from '@playwright/test';

import { canvasColors, canvasHash } from './helpers/decor';
import { enableGlass } from './helpers/glass';

const CANVAS = '#intro [data-decor="dots"] canvas';
const WIDTHS = [390, 768, 1440] as const;

const sweep = async (page: Page, width: number) => {
  await page.mouse.move(width * 0.4, 300);
  await page.mouse.move(width * 0.6, 340, { steps: 10 });
};

for (const width of WIDTHS) {
  test(`hero dot grid keeps layout and scroll at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
    await expect
      .poll(() => canvasColors(page, CANVAS))
      .toBeGreaterThanOrEqual(2);

    const pointerEvents = await page
      .locator(CANVAS)
      .evaluate((node) => getComputedStyle(node).pointerEvents);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    const before = await page.locator('#intro').boundingBox();
    const title = await page.locator('#intro h1').boundingBox();

    await page.evaluate(() =>
      document.querySelectorAll('[data-decor]').forEach((n) => n.remove())
    );

    expect(pointerEvents).toBe('none');
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await page.locator('#intro').boundingBox()).toEqual(before);
    expect(await page.locator('#intro h1').boundingBox()).toEqual(title);
  });
}

test('hero dots react to the cursor and stand in Glass mode', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
  await page.waitForTimeout(500);

  const rest = await canvasHash(page, CANVAS);

  await sweep(page, 1440);
  await page.waitForTimeout(150);

  expect(await canvasHash(page, CANVAS)).not.toBe(rest);

  await page.mouse.move(10, 880);
  await page.waitForTimeout(1500);
  await enableGlass(page);
  await page.waitForTimeout(600);

  const still = await canvasHash(page, CANVAS);

  await sweep(page, 1440);
  await page.waitForTimeout(400);

  expect(await canvasHash(page, CANVAS)).toBe(still);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('hero dots are drawn once and ignore the cursor', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
    await expect
      .poll(() => canvasColors(page, CANVAS))
      .toBeGreaterThanOrEqual(2);

    const rest = await canvasHash(page, CANVAS);

    await sweep(page, 1440);
    await page.waitForTimeout(400);

    expect(await canvasHash(page, CANVAS)).toBe(rest);
  });
});
