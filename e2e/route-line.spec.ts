import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const WIDTHS = [375, 768, 1440, 1920] as const;
const PATHS = [
  '/',
  '/design',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  '/ai-workflow',
  '/stack'
] as const;
const VIEWPORT_HEIGHTS = [900, 4000] as const;
const TOLERANCE_PX = 1;
const MOBILE_MAX_WIDTH = 767;

for (const path of PATHS) {
  for (const width of WIDTHS) {
    for (const height of VIEWPORT_HEIGHTS) {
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

            return Math.max(
              Math.abs(lineTop - header.getBoundingClientRect().bottom),
              Math.abs(footer.getBoundingClientRect().top - lineBottom)
            );
          });

        await expect.poll(measure).toBeLessThanOrEqual(TOLERANCE_PX);
      });
    }
  }
}
