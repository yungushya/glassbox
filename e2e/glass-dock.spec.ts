import { expect, test } from '@playwright/test';

import { glassToggle, waitScanDone } from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';

const MIN_GAP_PX = 8;

for (const width of [1440, 390]) {
  test(`dock buttons keep a gap on hover at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/orders/table');
    await revealAll(page);
    await glassToggle(page).click();
    await waitScanDone(page);

    const buttons = page.locator('[data-glass-dock] button');
    const count = await buttons.count();

    for (let i = 0; i < count; i += 1) {
      const box = await buttons.nth(i).boundingBox();

      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }

    const measure = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('[data-glass-dock] button')].map((el) => {
          const r = el.getBoundingClientRect();

          return {
            left: r.left,
            right: r.right,
            top: r.top,
            bottom: r.bottom
          };
        })
      );

    for (let i = 0; i < count; i += 1) {
      const box = await buttons.nth(i).boundingBox();

      for (const x of [box!.x + 2, box!.x + box!.width - 2]) {
        await page.mouse.move(x, box!.y + box!.height / 2, { steps: 6 });
        await page.waitForTimeout(500);

        const rects = await measure();

        for (let a = 0; a < rects.length; a += 1) {
          for (let b = a + 1; b < rects.length; b += 1) {
            const first = rects[a]!;
            const second = rects[b]!;
            const gapX = Math.max(
              second.left - first.right,
              first.left - second.right
            );
            const gapY = Math.max(
              second.top - first.bottom,
              first.top - second.bottom
            );

            expect(Math.max(gapX, gapY)).toBeGreaterThanOrEqual(MIN_GAP_PX);
          }
        }
      }
    }
  });
}

test('hiding annotations keeps cards in the DOM until the exit ends', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/orders/table');
  await revealAll(page);
  await glassToggle(page).click();
  await waitScanDone(page);

  const note = page.locator('article[data-glass-note]').first();

  await expect(note).toBeAttached();

  const state = await page.evaluate(
    () =>
      new Promise<{ attached: boolean; inert: boolean; pressed: string }>(
        (resolve) => {
          const button = document.querySelector<HTMLButtonElement>(
            '[data-glass-dock] button'
          );

          button!.click();

          requestAnimationFrame(() =>
            resolve({
              attached: !!document.querySelector('article[data-glass-note]'),
              inert: !!document.querySelector('[data-glass-notes][inert]'),
              pressed: button!.textContent ?? ''
            })
          );
        }
      )
  );

  expect(state.attached).toBe(true);
  expect(state.inert).toBe(true);
  expect(state.pressed).toBe('Показать аннотации');

  await expect(note).not.toBeAttached();
});
