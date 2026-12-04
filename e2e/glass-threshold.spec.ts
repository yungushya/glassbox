import { expect, type Page, test } from '@playwright/test';

import { DESKTOP_MIN_PX, glassToggle } from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';

const WIDTHS = [
  DESKTOP_MIN_PX - 1,
  DESKTOP_MIN_PX,
  1100,
  1280,
  1440,
  1920,
  2560
];
const PATHS = [
  '/',
  '/design',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  '/ai-workflow',
  'entry',
  '/stack'
];

const readState = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => {
      const rect = document.querySelector(selector)?.getBoundingClientRect();

      return rect
        ? [
            Math.round(rect.x),
            Math.round(rect.y + window.scrollY),
            Math.round(rect.width),
            Math.round(rect.height)
          ]
        : null;
    };

    return {
      scrollHeight: document.documentElement.scrollHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      boxes: ['[data-site-header]', 'main', 'footer', 'h1'].map(box)
    };
  });

const readGlass = (page: Page) =>
  page.evaluate(() => {
    const scrollY = window.scrollY;
    const footer = document.querySelector('footer');
    const header = document.querySelector('[data-site-header]');
    const dock = document.querySelector('[data-glass-dock]');
    const cards = Array.from(
      document.querySelectorAll('article[data-glass-note]')
    ).map((card) => {
      const rect = card.getBoundingClientRect();

      return { top: rect.top + scrollY, bottom: rect.bottom + scrollY };
    });
    const footerTop = footer
      ? footer.getBoundingClientRect().top + scrollY
      : Infinity;
    const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
    const topAt = (element: Element | null) => {
      if (!element) return null;

      const rect = element.getBoundingClientRect();

      return document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2
      );
    };

    return {
      cards: cards.length,
      dots: document.querySelectorAll('[data-glass-dot]').length,
      layers: document.querySelectorAll('[data-glass-layer]').length,
      blocks: document.querySelectorAll('[data-xray-id]').length,
      frames: document.querySelectorAll('[data-glass-frame]').length,
      holes: document.querySelectorAll('[data-glass-dim] mask rect').length - 1,
      onFooter: cards.filter((card) => card.bottom > footerTop + 1).length,
      underHeader: cards.filter((card) => card.top < headerBottom - 1).length,
      headerOnTop: Boolean(topAt(header)?.closest('[data-site-header]')),
      dockOnTop: dock
        ? Boolean(topAt(dock)?.closest('[data-glass-dock]'))
        : true
    };
  });

const findEntry = async (page: Page, prefix: string) => {
  await page.goto(`${prefix}/ai-workflow`);
  await revealAll(page);

  const href = await page
    .locator('a[href*="/ai-workflow/entries/"]')
    .first()
    .getAttribute('href');

  expect(href).toBeTruthy();

  return href ?? '';
};

test.describe('glass mode around the threshold', () => {
  test.use({ reducedMotion: 'reduce' });
  test.setTimeout(300_000);

  for (const prefix of ['', '/en']) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`mode, layout and layers ${prefix || 'ru'} ${colorScheme}`, async ({
        page
      }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });

        for (const path of PATHS) {
          const url =
            path === 'entry'
              ? await findEntry(page, prefix)
              : `${prefix}${path === '/' && prefix ? '' : path}`;
          const label = `${prefix}${path}`;

          await page.setViewportSize({ width: 1920, height: 900 });
          await page.goto(url);
          await revealAll(page);

          const baseline = new Map<
            number,
            Awaited<ReturnType<typeof readState>>
          >();

          for (const width of WIDTHS) {
            await page.setViewportSize({ width, height: 900 });
            await page.waitForTimeout(250);
            baseline.set(width, await readState(page));
          }

          await glassToggle(page).click();
          await expect(page.locator('[data-glass-layer]')).toBeAttached();

          for (const width of [...WIDTHS, DESKTOP_MIN_PX - 1, DESKTOP_MIN_PX]) {
            const at = `${label} ${width}px`;

            await page.setViewportSize({ width, height: 900 });
            await page.waitForTimeout(350);
            await page.evaluate(() => window.scrollTo(0, 0));

            const state = await readState(page);
            const glass = await readGlass(page);
            const before = baseline.get(width);

            expect(state.scrollWidth, at).toBeLessThanOrEqual(state.innerWidth);
            expect(
              Math.abs(state.scrollHeight - (before?.scrollHeight ?? 0)),
              at
            ).toBeLessThanOrEqual(1);
            expect(state.boxes, at).toEqual(before?.boxes);
            expect(glass.layers, at).toBe(1);
            expect(glass.frames, at).toBe(glass.blocks);
            expect(glass.holes, at).toBe(glass.blocks);

            if (width >= DESKTOP_MIN_PX) {
              expect(glass.cards, at).toBeGreaterThan(0);
              expect(glass.dots, at).toBe(0);
              expect(glass.onFooter, at).toBe(0);
              expect(glass.underHeader, at).toBe(0);
            } else {
              expect(glass.cards, at).toBe(0);
              expect(glass.dots, at).toBe(glass.blocks);
            }

            expect(glass.headerOnTop, at).toBe(true);
            expect(glass.dockOnTop, at).toBe(true);
          }
        }
      });
    }
  }
});
