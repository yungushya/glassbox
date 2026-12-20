import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';
import { MOBILE_WIDTHS, SITE_PATHS } from './matrix';

const ROUTE_PATHS = SITE_PATHS.filter((path) => path !== '/');

const WIDTHS = [...new Set([...MOBILE_WIDTHS, 1440])];

for (const path of ROUTE_PATHS) {
  for (const width of WIDTHS) {
    test(`poster layers replace the route line on ${path} at ${width}px`, async ({
      page
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await revealAll(page);

      const report = await page.evaluate(() => {
        const inner = document.querySelector<HTMLElement>('main > div');
        const slabs = document.querySelectorAll('main section[data-surface]');

        return {
          line: inner ? getComputedStyle(inner, '::before').content : '',
          slabs: slabs.length,
          fits:
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth
        };
      });

      expect(report.line).toBe('none');
      expect(report.slabs).toBeGreaterThan(0);
      expect(report.fits).toBe(true);
    });
  }
}
