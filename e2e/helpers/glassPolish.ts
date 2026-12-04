import { expect, type Page } from '@playwright/test';

import { DESKTOP_QUERY } from '../../src/constants/glass';

export const DESKTOP_MIN_PX = Number(/\d+/.exec(DESKTOP_QUERY)?.[0]);

export const CARDS_PX = DESKTOP_MIN_PX + 160;

export const glassToggle = (page: Page) =>
  page
    .locator('[data-site-header]')
    .getByRole('button', { name: 'Glass mode', exact: true });

export const waitScanDone = async (page: Page, timeout = 30_000) => {
  await expect(page.locator('[data-glass-layer]')).toBeAttached({ timeout });
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            !document.querySelector('[data-glass-scan-line]') &&
            document.querySelectorAll('[data-glass-frame]').length ===
              document.querySelectorAll('[data-xray-id]').length
        ),
      { timeout }
    )
    .toBe(true);
};

export const measureOverlaps = (page: Page) =>
  page.evaluate(() => {
    const scrollY = window.scrollY;
    const main = document.querySelector('main');
    const texts: { l: number; t: number; r: number; b: number; s: string }[] =
      [];

    if (main) {
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      let node: Node | null;

      while ((node = walker.nextNode())) {
        const element = node.parentElement;

        if (!element || !node.textContent?.trim()) continue;
        if (element.closest('[data-glass-layer]')) continue;

        const style = getComputedStyle(element);

        if (style.visibility === 'hidden' || style.display === 'none') continue;

        const range = document.createRange();

        range.selectNodeContents(node);

        const clips: DOMRect[] = [];

        for (
          let a: HTMLElement | null = element;
          a && a !== document.body;
          a = a.parentElement
        ) {
          if (getComputedStyle(a).overflowX !== 'visible')
            clips.push(a.getBoundingClientRect());
        }

        for (const rect of range.getClientRects()) {
          if (rect.width <= 0 || rect.height <= 0) continue;

          let l = rect.left;
          let r = rect.right;

          for (const clip of clips) {
            l = Math.max(l, clip.left);
            r = Math.min(r, clip.right);
          }

          if (r - l > 0)
            texts.push({
              l,
              r,
              t: rect.top + scrollY,
              b: rect.bottom + scrollY,
              s: node.textContent.trim().slice(0, 24)
            });
        }
      }
    }

    const cards = Array.from(
      document.querySelectorAll('article[data-glass-note]')
    ).map((card) => {
      const rect = card.getBoundingClientRect();

      return {
        l: rect.left,
        r: rect.right,
        t: rect.top + scrollY,
        b: rect.bottom + scrollY
      };
    });

    const cardHits = cards.filter((card) =>
      texts.some(
        (text) =>
          card.l < text.r - 1 &&
          card.r > text.l + 1 &&
          card.t < text.b - 1 &&
          card.b > text.t + 1
      )
    ).length;

    let leaderHits = 0;

    document.querySelectorAll('[data-glass-layer] svg path').forEach((path) => {
      const match =
        /M ([\d.-]+) ([\d.-]+) H ([\d.-]+) V ([\d.-]+) H ([\d.-]+)/.exec(
          path.getAttribute('d') ?? ''
        );

      if (!match) return;

      const [sx, sy, bx, ey, ex] = match.slice(1).map(Number) as [
        number,
        number,
        number,
        number,
        number
      ];
      const segments = [
        [sx, sy, bx, sy],
        [bx, sy, bx, ey],
        [bx, ey, ex, ey]
      ] as const;

      const isHit = segments.some(([x1, y1, x2, y2]) =>
        texts.some(
          (text) =>
            Math.min(x1, x2) < text.r - 1 &&
            Math.max(x1, x2) > text.l + 1 &&
            Math.min(y1, y2) <= text.b - 1 &&
            Math.max(y1, y2) >= text.t + 1
        )
      );

      if (isHit) leaderHits += 1;
    });

    return {
      cards: cards.length,
      cardHits,
      leaderHits,
      hasHorizontalScroll:
        document.documentElement.scrollWidth > window.innerWidth
    };
  });
