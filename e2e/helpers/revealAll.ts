import { expect, type Page } from '@playwright/test';

export const revealAll = async (page: Page) => {
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight })
  );
  await expect(page.locator('[data-reveal="pending"]')).toHaveCount(0);
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((animation) => animation.finished))
  );
  await page.evaluate(() => window.scrollTo({ top: 0 }));
};
