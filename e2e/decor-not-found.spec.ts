import { expect, test } from '@playwright/test';

import { canvasColors, isDecorAnimating } from './helpers/decor';

const CANVAS = '[data-decor="texture"] canvas';
const PAGES = [
  { path: '/nope', home: 'На главную', root: '/' },
  { path: '/en/nope', home: 'Home', root: '/en' }
] as const;

for (const { path, home, root } of PAGES) {
  test.describe(`404 ${path}`, () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('texture is drawn, moves at rest and stands in Glass mode', async ({
      page
    }) => {
      await page.goto(path);
      await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
      await expect(page.locator('[data-decor="texture"]')).toHaveAttribute(
        'aria-hidden',
        'true'
      );
      await expect
        .poll(() => canvasColors(page, CANVAS))
        .toBeGreaterThanOrEqual(2);

      expect(await isDecorAnimating(page, CANVAS)).toBe(true);

      await page.evaluate(() => {
        document.documentElement.dataset.glass = 'on';
      });
      await page.waitForTimeout(300);

      expect(await isDecorAnimating(page, CANVAS)).toBe(false);

      await page.evaluate(() => {
        delete document.documentElement.dataset.glass;
      });

      await expect.poll(() => isDecorAnimating(page, CANVAS, 600)).toBe(true);
    });

    test('canvas does not catch the pointer and does not shift layout', async ({
      page
    }) => {
      await page.goto(path);
      await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });

      const pointerEvents = await page
        .locator(CANVAS)
        .evaluate((node) => getComputedStyle(node).pointerEvents);
      const before = await page.locator('h1').boundingBox();

      await page.evaluate(() =>
        document.querySelectorAll('[data-decor]').forEach((n) => n.remove())
      );

      const after = await page.locator('h1').boundingBox();

      expect(pointerEvents).toBe('none');
      expect(before).toEqual(after);
    });

    test('home button is reachable by keyboard and leads home', async ({
      page
    }) => {
      await page.goto(path);

      const link = page.getByRole('link', { name: home, exact: true });

      await page.keyboard.press('Tab');
      await expect
        .poll(async () => {
          while (!(await link.evaluate((n) => n === document.activeElement))) {
            await page.keyboard.press('Tab');
          }

          return true;
        })
        .toBe(true);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(new RegExp(`${root}$`));
    });

    test('mouse pushes the button away, then it can be caught', async ({
      page
    }) => {
      await page.goto(path);

      const wrapper = page.getByTestId('runaway-home');
      const link = page.getByRole('link', { name: home, exact: true });
      const start = await link.boundingBox();

      if (!start) throw new Error('button not found');

      const cx = start.x + start.width / 2;
      const cy = start.y + start.height / 2;

      await page.mouse.move(cx + 260, cy);
      await page.mouse.move(cx + 20, cy, { steps: 12 });
      await page.waitForTimeout(500);

      const moved = await link.boundingBox();

      expect(
        Math.hypot((moved?.x ?? 0) - start.x, (moved?.y ?? 0) - start.y)
      ).toBeGreaterThan(40);

      for (let i = 0; i < 6; i += 1) {
        await page.mouse.move(cx + 900, cy + 300, { steps: 6 });
        await page.waitForTimeout(700);

        const home1 = await link.boundingBox();

        if (!home1) throw new Error('button lost');

        await page.mouse.move(home1.x + home1.width / 2 - 40, home1.y + 20, {
          steps: 10
        });
        await page.waitForTimeout(250);
      }

      await page.mouse.move(cx + 900, cy + 300, { steps: 6 });
      await page.waitForTimeout(900);
      await expect(wrapper).toBeVisible();
      await link.click({ timeout: 5000 });
      await expect(page).toHaveURL(new RegExp(`${root}$`));
    });
  });

  test.describe(`404 ${path} reduced motion`, () => {
    test.use({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce'
    });

    test('texture is a still frame and the button stays put', async ({
      page
    }) => {
      await page.goto(path);
      await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
      await expect
        .poll(() => canvasColors(page, CANVAS))
        .toBeGreaterThanOrEqual(2);

      expect(await isDecorAnimating(page, CANVAS)).toBe(false);

      const link = page.getByRole('link', { name: home, exact: true });
      const start = await link.boundingBox();

      if (!start) throw new Error('button not found');

      await page.mouse.move(start.x + start.width + 200, start.y);
      await page.mouse.move(start.x + start.width / 2, start.y + 10, {
        steps: 12
      });
      await page.waitForTimeout(500);

      expect(await link.boundingBox()).toEqual(start);
    });
  });

  test.describe(`404 ${path} touch`, () => {
    test.use({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 800 }
    });

    test('button is a plain link on touch screens', async ({ page }) => {
      await page.goto(path);

      const link = page.getByRole('link', { name: home, exact: true });
      const start = await link.boundingBox();

      await page.waitForTimeout(500);

      expect(await link.boundingBox()).toEqual(start);
      await link.tap();
      await expect(page).toHaveURL(new RegExp(`${root}$`));
    });
  });
}
