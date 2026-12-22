import { expect, test } from '@playwright/test';

import { enableGlass, expectNoteCards } from './helpers/glass';
import { revealAll } from './helpers/revealAll';

const SIZES = [
  { width: 1366, height: 650 },
  { width: 1280, height: 600 }
];

for (const size of SIZES) {
  test(`annotation card fits the window at ${size.width}x${size.height}`, async ({
    page
  }) => {
    await page.setViewportSize(size);
    await page.goto('/orders/form');
    await revealAll(page);
    await enableGlass(page);
    await expectNoteCards(page);

    for (const y of [0, 200, 450]) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(250);

      const bounds = await page.evaluate(() => {
        const block = document.querySelector('[data-xray-id="order-brief"]');
        const id = block?.getAttribute('aria-describedby');
        const card = id ? document.getElementById(id) : null;
        const rect = card?.getBoundingClientRect();
        const blockRect = block?.getBoundingClientRect();

        return {
          top: rect?.top ?? 0,
          bottom: rect?.bottom ?? 0,
          blockTop: blockRect?.top ?? 0,
          blockBottom: blockRect?.bottom ?? 0,
          viewport: window.innerHeight
        };
      });

      const isBlockInView =
        bounds.blockTop < bounds.viewport / 2 &&
        bounds.blockBottom > bounds.viewport / 2;

      if (!isBlockInView) continue;

      expect(bounds.top).toBeGreaterThanOrEqual(8);
      expect(bounds.bottom).toBeLessThanOrEqual(bounds.viewport - 8);
    }
  });
}
