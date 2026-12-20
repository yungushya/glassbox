import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';
import { MOBILE_WIDTHS, SITE_PATHS } from './matrix';

const ROUTE_PATHS = SITE_PATHS.filter((path) => path !== '/');

const TOLERANCE_PX = 1;
const MAX_MARK_FONT_PX = 14.5;
const MOBILE_MAX_WIDTH = 767;

for (const path of ROUTE_PATHS) {
  for (const width of MOBILE_WIDTHS) {
    test(`section marks are whole and aligned on ${path} at ${width}px`, async ({
      page
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await revealAll(page);

      if (width <= MOBILE_MAX_WIDTH) {
        const hidden = await page.evaluate(() =>
          Array.from(
            document.querySelectorAll(
              'main section > div > div > p[data-active]'
            )
          ).map((mark) => mark.checkVisibility())
        );

        expect(hidden.length).toBeGreaterThan(0);
        expect(hidden.some(Boolean)).toBe(false);

        return;
      }

      const marks = await page.evaluate(() => {
        const must = <T extends Element>(element: T | null, name: string) => {
          if (!element) throw new Error(`${name} not found`);

          return element;
        };

        const inner = must(
          document.querySelector<HTMLElement>('main > div'),
          'route container'
        );
        const rootStyle = getComputedStyle(document.documentElement);
        const markSize =
          parseFloat(rootStyle.getPropertyValue('--mark-size')) *
          parseFloat(rootStyle.fontSize);
        const lineStyle = getComputedStyle(inner, '::before');
        const lineCenter =
          inner.getBoundingClientRect().left +
          parseFloat(lineStyle.left) +
          parseFloat(lineStyle.width) / 2;

        return Array.from(document.querySelectorAll('main section')).map(
          (section) => {
            const mark = must(
              section.querySelector<HTMLElement>('[data-active]'),
              'mark'
            );
            const heading = must(
              section.querySelector<HTMLElement>('h1, h2'),
              'heading'
            );
            const markRect = mark.getBoundingClientRect();
            const headingRect = heading.getBoundingClientRect();
            const lineHeight = parseFloat(getComputedStyle(heading).lineHeight);
            const range = document.createRange();
            range.selectNodeContents(mark);
            const glyph = range.getBoundingClientRect();

            return {
              id: section.id,
              markSize,
              width: markRect.width,
              height: markRect.height,
              insideViewport:
                markRect.left >= 0 && markRect.right <= window.innerWidth,
              glyphInside:
                glyph.left >= markRect.left - 0.5 &&
                glyph.right <= markRect.right + 0.5 &&
                glyph.top >= markRect.top - 0.5 &&
                glyph.bottom <= markRect.bottom + 0.5,
              fontSize: parseFloat(getComputedStyle(mark).fontSize),
              dy:
                markRect.top +
                markRect.height / 2 -
                (headingRect.top + lineHeight / 2),
              dx: markRect.left + markRect.width / 2 - lineCenter
            };
          }
        );
      });

      expect(marks.length).toBeGreaterThan(0);

      for (const mark of marks) {
        expect(mark.width, `${mark.id} width`).toBeCloseTo(mark.markSize, 0);
        expect(mark.height, `${mark.id} height`).toBeCloseTo(mark.markSize, 0);
        expect(mark.insideViewport, `${mark.id} in viewport`).toBe(true);
        expect(mark.glyphInside, `${mark.id} glyph inside`).toBe(true);
        expect(mark.fontSize, `${mark.id} font size`).toBeLessThanOrEqual(
          MAX_MARK_FONT_PX
        );
        expect(Math.abs(mark.dy), `${mark.id} vertical`).toBeLessThanOrEqual(
          TOLERANCE_PX
        );
        expect(Math.abs(mark.dx), `${mark.id} horizontal`).toBeLessThanOrEqual(
          TOLERANCE_PX
        );
      }
    });
  }
}
