import { expect, type Page, test } from '@playwright/test';

import { DESKTOP_MIN_PX, glassToggle } from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';
import { SITE_PATHS, THRESHOLD_BELOW_PX, THRESHOLD_PX } from './matrix';

const BASE_WIDTHS = [THRESHOLD_BELOW_PX, THRESHOLD_PX, 1440];
const GLASS_WIDTHS = [
  THRESHOLD_BELOW_PX,
  THRESHOLD_PX,
  1440,
  THRESHOLD_PX,
  THRESHOLD_BELOW_PX
];
const PATHS = [...SITE_PATHS, 'entry'] as const;
const SETTLE_TIMEOUT_MS = 10_000;
const STABLE_READS = 3;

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

const resizeTo = async (page: Page, width: number) => {
  await page.setViewportSize({ width, height: 900 });
  await page.evaluate(async (target) => {
    const nextFrame = () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    while (window.innerWidth !== target) await nextFrame();

    await nextFrame();
    await nextFrame();
  }, width);
  await page.evaluate(() => window.scrollTo(0, 0));

  let previous = '';
  let stable = 0;

  await expect
    .poll(
      async () => {
        const current = JSON.stringify([
          await readState(page),
          await readGlass(page)
        ]);

        stable = current === previous ? stable + 1 : 0;
        previous = current;

        return stable;
      },
      { timeout: SETTLE_TIMEOUT_MS, intervals: [100] }
    )
    .toBeGreaterThanOrEqual(STABLE_READS);
};

const CASES = [
  ...PATHS.map((path) => ({
    path,
    prefix: '',
    colorScheme: 'light' as const
  })),
  { path: '/', prefix: '/en', colorScheme: 'light' as const },
  { path: '/orders/table', prefix: '', colorScheme: 'dark' as const },
  { path: '/ai-workflow', prefix: '/en', colorScheme: 'dark' as const }
];

test.describe('glass mode around the threshold', () => {
  test.use({ reducedMotion: 'reduce' });
  test.setTimeout(120_000);

  for (const { path, prefix, colorScheme } of CASES) {
    test(`mode, layout and layers ${prefix || 'ru'}${path} ${colorScheme}`, async ({
      page
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });

      const url =
        path === 'entry'
          ? await findEntry(page, prefix)
          : `${prefix}${path === '/' && prefix ? '' : path}`;
      const at = `${prefix}${path}`;

      await page.setViewportSize({ width: 1920, height: 900 });
      await page.goto(url);
      await revealAll(page);

      const baseline = new Map<number, Awaited<ReturnType<typeof readState>>>();

      for (const width of BASE_WIDTHS) {
        await resizeTo(page, width);
        baseline.set(width, await readState(page));
      }

      await glassToggle(page).click();
      await expect(page.locator('[data-glass-layer]')).toBeAttached();

      for (const width of GLASS_WIDTHS) {
        const label = `${at} ${width}px`;

        await resizeTo(page, width);

        const state = await readState(page);
        const glass = await readGlass(page);
        const before = baseline.get(width);

        expect(state.scrollWidth, label).toBeLessThanOrEqual(state.innerWidth);
        expect(
          Math.abs(state.scrollHeight - (before?.scrollHeight ?? 0)),
          label
        ).toBeLessThanOrEqual(1);
        expect(state.boxes, label).toEqual(before?.boxes);
        expect(glass.layers, label).toBe(1);
        expect(glass.frames, label).toBe(glass.blocks);
        expect(glass.holes, label).toBe(glass.blocks);

        if (width >= DESKTOP_MIN_PX) {
          expect(glass.cards, label).toBeGreaterThan(0);
          expect(glass.dots, label).toBe(0);
          expect(glass.onFooter, label).toBe(0);
          expect(glass.underHeader, label).toBe(0);
        } else {
          expect(glass.cards, label).toBe(0);
          expect(glass.dots, label).toBe(glass.blocks);
        }

        expect(glass.headerOnTop, label).toBe(true);
        expect(glass.dockOnTop, label).toBe(true);
      }
    });
  }
});
