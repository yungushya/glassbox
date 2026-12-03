import { expect, type Page } from '@playwright/test';

const REVEAL_TIMEOUT_MS = 15_000;

export const revealAll = async (page: Page) => {
  await page.waitForFunction(() =>
    Object.keys(document.querySelector('main') ?? {}).some((key) =>
      key.startsWith('__reactFiber')
    )
  );
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const pending = document.querySelector('[data-reveal="pending"]');

          pending?.scrollIntoView({ block: 'center', behavior: 'instant' });

          return document.querySelectorAll('[data-reveal="pending"]').length;
        }),
      { timeout: REVEAL_TIMEOUT_MS, intervals: [100] }
    )
    .toBe(0);
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect?.getComputedTiming().iterations !== Infinity
        )
        .map((animation) => animation.finished)
    )
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
};
