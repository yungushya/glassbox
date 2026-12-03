import { expect, type Page } from '@playwright/test';

export const revealAll = async (page: Page) => {
  await page.evaluate(async () => {
    const step = Math.max(window.innerHeight / 2, 200);

    for (
      let top = 0;
      top <= document.documentElement.scrollHeight;
      top += step
    ) {
      window.scrollTo({ top });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }

    window.scrollTo({ top: document.documentElement.scrollHeight });
  });
  await expect(page.locator('[data-reveal="pending"]')).toHaveCount(0);
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((animation) => animation.finished))
  );
  await page.evaluate(() => window.scrollTo({ top: 0 }));
};
