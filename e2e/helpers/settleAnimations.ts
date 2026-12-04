import type { Page } from '@playwright/test';

const SCAN_WAIT_MS = 30_000;

export const settleAnimations = (page: Page) =>
  page.evaluate(async (scanWaitMs) => {
    const nextFrame = () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const startedAt = performance.now();

    while (
      document.querySelector('[data-glass-scan-line]') &&
      performance.now() - startedAt < scanWaitMs
    )
      await nextFrame();

    await nextFrame();
    await nextFrame();

    await Promise.allSettled(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect?.getComputedTiming().iterations !== Infinity
        )
        .map((animation) => animation.finished)
    );
  }, SCAN_WAIT_MS);
