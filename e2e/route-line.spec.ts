import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';
import { MOBILE_WIDTHS, SITE_PATHS } from './matrix';

const TALL_HEIGHT = 4000;
const CASES = [
  ...SITE_PATHS.flatMap((path) =>
    MOBILE_WIDTHS.map((width) => ({ path, width, height: 900 }))
  ),
  { path: '/' as string, width: 768, height: 900 },
  { path: '/' as string, width: 1440, height: TALL_HEIGHT },
  { path: '/orders/table' as string, width: 1440, height: TALL_HEIGHT }
];
const TOLERANCE_PX = 1;
const MOBILE_MAX_WIDTH = 767;

for (const { path, width, height } of CASES) {
  test(`route line spans from header to footer on (hidden on phones) ${path} at ${width}x${height}`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto(path);
    await revealAll(page);

    if (width <= MOBILE_MAX_WIDTH) {
      const display = await page.evaluate(() => {
        const inner = document.querySelector<HTMLElement>('main > div');

        return inner ? getComputedStyle(inner, '::before').display : '';
      });

      expect(display).toBe('none');

      return;
    }

    const measure = () =>
      page.evaluate(() => {
        const inner = document.querySelector<HTMLElement>('main > div');
        const header = document.querySelector('[data-site-header]');
        const footer = document.querySelector('footer');

        if (!inner || !header || !footer) return Number.NaN;

        const line = getComputedStyle(inner, '::before');
        const lineTop =
          inner.getBoundingClientRect().top + parseFloat(line.top);
        const lineBottom = lineTop + parseFloat(line.height);
        const isRail = getComputedStyle(header).position === 'fixed';
        const start = isRail ? 0 : header.getBoundingClientRect().bottom;

        return Math.max(
          Math.abs(lineTop - start),
          Math.abs(footer.getBoundingClientRect().top - lineBottom)
        );
      });

    await expect.poll(measure).toBeLessThanOrEqual(TOLERANCE_PX);
  });
}
