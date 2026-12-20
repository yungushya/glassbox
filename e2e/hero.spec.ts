import { expect, test } from '@playwright/test';

const WIDTHS = [375, 1440, 2560] as const;
const TOLERANCE_PX = 1;
const MAX_LINE_CHARS = 68;
const STACK_BELOW_PX = 768;

for (const width of WIDTHS) {
  test(`hero text and sticker link follow the poster layout at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');

    const edges = await page.evaluate(() => {
      const hero = document.querySelector('#intro');
      const left = (element: Element | null | undefined) =>
        element?.getBoundingClientRect().left ?? Number.NaN;
      const paragraphs = Array.from(
        hero?.querySelectorAll('p:not([data-active])') ?? []
      );

      return {
        title: left(hero?.querySelector('h1')),
        paragraphs: paragraphs.map(left),
        button: left(hero?.querySelector('a')),
        stickerRight:
          hero?.querySelector('a')?.getBoundingClientRect().right ?? Number.NaN,
        heroRight: hero?.getBoundingClientRect().right ?? Number.NaN,
        href: hero?.querySelector('a')?.getAttribute('href')
      };
    });

    expect(edges.paragraphs.length).toBeGreaterThanOrEqual(1);

    const isStacked = width < STACK_BELOW_PX;

    for (const edge of isStacked
      ? [...edges.paragraphs, edges.button]
      : edges.paragraphs) {
      expect(Math.abs(edge - edges.title)).toBeLessThanOrEqual(TOLERANCE_PX);
    }

    expect(edges.href).toBe('#how');

    if (!isStacked) {
      expect(edges.button).toBeGreaterThan(width / 2);
      expect(edges.stickerRight).toBeLessThan(edges.heroRight);
    }
  });

  test(`hero lead lines stay within ${MAX_LINE_CHARS} characters at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    const longest = await page.evaluate(() => {
      const lead = document
        .querySelector('#intro h1')
        ?.closest('section')
        ?.querySelectorAll('p:not([data-active])')[0];
      const node = lead?.firstChild;

      if (!node || node.nodeType !== Node.TEXT_NODE) return Number.NaN;

      const range = document.createRange();
      let lastTop: number | null = null;
      let count = 0;
      let longestLine = 0;

      for (let index = 0; index < (node.textContent?.length ?? 0); index += 1) {
        range.setStart(node, index);
        range.setEnd(node, index + 1);
        const top = Math.round(range.getBoundingClientRect().top);

        if (lastTop !== null && Math.abs(top - lastTop) > 4) {
          longestLine = Math.max(longestLine, count);
          count = 0;
        }

        lastTop = top;
        count += 1;
      }

      return Math.max(longestLine, count);
    });

    expect(longest).toBeGreaterThan(0);
    expect(longest).toBeLessThanOrEqual(MAX_LINE_CHARS);
  });
}
