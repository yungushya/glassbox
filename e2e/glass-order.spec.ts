import { expect, test } from '@playwright/test';

import { DESKTOP_MIN_PX, glassToggle } from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';
import { sampleScanOrder } from './helpers/scanOrder';

const PATHS = ['/', '/orders/table', '/ai-workflow'];
const WIDTHS = [375, DESKTOP_MIN_PX, 1440, 1920];

test.describe.configure({ mode: 'parallel' });

for (const colorScheme of ['light', 'dark'] as const) {
  for (const path of PATHS) {
    for (const width of WIDTHS) {
      test(`annotations follow the scan line on ${path} at ${width}px ${colorScheme}`, async ({
        page
      }) => {
        test.setTimeout(90_000);

        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await revealAll(page);

        const report = await sampleScanOrder(page, { clickToggle: true });

        expect(report.blocks).toBeGreaterThan(1);
        expect(report.sawPartial).toBe(true);
        expect(report.cardsAtStart).toBe(0);
        expect(report.dotsAtStart).toBe(0);
        expect(report.earlyFrames).toEqual([]);
        expect(report.earlyAnnotations).toEqual([]);
        expect(report.annotationsBeforeFrame).toEqual([]);
        expect(report.hiddenButReachable).toEqual([]);
        expect(report.orderViolations).toEqual([]);
        expect(report.duplicates).toEqual([]);
        expect(report.finalFrames).toBe(report.blocks);

        if (width >= DESKTOP_MIN_PX) {
          expect(report.finalCards).toBeGreaterThan(0);
          expect(report.finalDots).toBe(0);
        } else {
          expect(report.finalCards).toBe(0);
          expect(report.finalDots).toBe(report.blocks);
        }
      });
    }
  }
}

test('turning glass off and on during the scan leaves no duplicates', async ({
  page
}) => {
  test.setTimeout(90_000);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/orders/table');
  await revealAll(page);
  await glassToggle(page).click();

  await expect
    .poll(() => page.locator('[data-glass-frame]').count())
    .toBeGreaterThan(0);

  await glassToggle(page).click();
  await glassToggle(page).click();

  const report = await sampleScanOrder(page, { clickToggle: false });

  expect(report.earlyFrames).toEqual([]);
  expect(report.earlyAnnotations).toEqual([]);
  expect(report.annotationsBeforeFrame).toEqual([]);
  expect(report.duplicates).toEqual([]);
  expect(report.finalFrames).toBe(report.blocks);
  await expect(page.locator('[data-glass-layer]')).toHaveCount(1);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows every frame and annotation at once', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/orders/table');
    await revealAll(page);
    await glassToggle(page).click();

    await expect(page.locator('[data-glass-scan-line]')).toHaveCount(0);
    await expect(page.locator('[data-glass-frame]')).toHaveCount(
      await page.locator('[data-xray-id]').count()
    );
    await expect(
      page.locator('article[data-glass-note][data-visible="false"]')
    ).toHaveCount(0);
  });
});

test('the scan label stays clear of cards and the dock', async ({ page }) => {
  test.setTimeout(90_000);

  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/orders/table');
    await revealAll(page);
    await glassToggle(page).click();

    const hits = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let count = 0;
          const startedAt = performance.now();

          const tick = () => {
            const label = document.querySelector<HTMLElement>(
              '[data-glass-scan-label]'
            );

            if (label && getComputedStyle(label).visibility !== 'hidden') {
              const box = label.getBoundingClientRect();
              const blockers = document.querySelectorAll<HTMLElement>(
                '[data-glass-dock], [data-glass-note][data-visible="true"], [data-glass-dot]'
              );

              for (const blocker of blockers) {
                const rect = blocker.getBoundingClientRect();

                if (
                  box.left < rect.right &&
                  box.right > rect.left &&
                  box.top < rect.bottom &&
                  box.bottom > rect.top
                )
                  count += 1;
              }
            }

            if (
              (!label && performance.now() - startedAt > 1500) ||
              performance.now() - startedAt > 40_000
            )
              resolve(count);
            else requestAnimationFrame(tick);
          };

          requestAnimationFrame(tick);
        })
    );

    expect(hits).toBe(0);
  }
});
