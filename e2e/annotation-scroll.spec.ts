import { expect, type Page, test } from '@playwright/test';

import { NOTE_SELECTOR, SCAN_TIMEOUT_MS } from './helpers/glass';
import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';

interface IScrollReport {
  animatedFrames: number;
  violations: number;
}

const startSampling = (page: Page, scrollerSelector: string) =>
  page.evaluate((selector) => {
    const state = { animatedFrames: 0, violations: 0, isRunning: true };

    (window as unknown as { __scroll: typeof state }).__scroll = state;

    const tick = () => {
      for (const scroller of document.querySelectorAll<HTMLElement>(selector)) {
        const scope = scroller.closest('[data-settle-scope]') ?? scroller;

        const running = scope
          .getAnimations({ subtree: true })
          .filter(
            (item) =>
              item instanceof CSSAnimation && item.playState === 'running'
          );

        if (running.length === 0) continue;

        state.animatedFrames += 1;

        const overflowY = getComputedStyle(scroller).overflowY;

        if (
          overflowY !== 'hidden' ||
          scroller.offsetWidth !== scroller.clientWidth
        )
          state.violations += 1;
      }

      if (state.isRunning) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, scrollerSelector);

const stopSampling = (page: Page) =>
  page.evaluate(() => {
    const state = (
      window as unknown as {
        __scroll: IScrollReport & { isRunning: boolean };
      }
    ).__scroll;

    state.isRunning = false;

    return {
      animatedFrames: state.animatedFrames,
      violations: state.violations
    };
  });

test('card scroller stays hidden while the annotation animates in', async ({
  page
}) => {
  test.setTimeout(90_000);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);
  await startSampling(page, `${NOTE_SELECTOR} [data-lenis-prevent]`);

  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();

  await expect(
    page.locator(`${NOTE_SELECTOR}[data-visible="true"]`)
  ).not.toHaveCount(0, { timeout: SCAN_TIMEOUT_MS });
  await expect(page.locator('[data-settling]')).toHaveCount(0, {
    timeout: SCAN_TIMEOUT_MS
  });

  await settleAnimations(page);

  const report = await stopSampling(page);

  expect(report.animatedFrames).toBeGreaterThan(0);
  expect(report.violations).toBe(0);

  const overflow = await page
    .locator(`${NOTE_SELECTOR}[data-visible="true"] [data-lenis-prevent]`)
    .first()
    .evaluate((element) => getComputedStyle(element).overflowY);

  expect(overflow).toBe('auto');
});

test('sheet scroller stays hidden while the sheet animates in', async ({
  page
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await revealAll(page);

  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();

  const dots = page.getByRole('button', { name: /Как сделано/ });

  await expect(dots.first()).toBeVisible({ timeout: SCAN_TIMEOUT_MS });
  await startSampling(page, '[role="dialog"] [data-lenis-prevent]');
  await dots.first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('[data-settling]')).toHaveCount(0);

  const report = await stopSampling(page);

  expect(report.animatedFrames).toBeGreaterThan(0);
  expect(report.violations).toBe(0);

  const overflow = await page
    .locator('[role="dialog"] [data-lenis-prevent]')
    .evaluate((element) => getComputedStyle(element).overflowY);

  expect(overflow).toBe('auto');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });

  test('scrollers are never marked as settling', async ({ page }) => {
    await page.goto('/');
    await revealAll(page);
    await startSampling(page, `${NOTE_SELECTOR} [data-lenis-prevent]`);

    await page
      .getByRole('button', { name: 'Glass mode', exact: true })
      .first()
      .click();

    await expect(
      page.locator(`${NOTE_SELECTOR}[data-visible="true"]`)
    ).not.toHaveCount(0, { timeout: SCAN_TIMEOUT_MS });
    await expect(page.locator('[data-settling]')).toHaveCount(0);

    const report = await stopSampling(page);

    expect(report.animatedFrames).toBe(0);
  });
});
