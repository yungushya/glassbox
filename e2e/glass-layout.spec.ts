import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';

const SCAN_TIMEOUT_MS = 15_000;
const NOTE_SELECTOR = 'article[id^="glass-note-"]';
const TOLERANCE_PX = 1;
const LAYOUT_SELECTORS = [
  '[data-site-header]',
  'main',
  'footer',
  'h1'
] as const;

const enableGlass = async (page: Page) => {
  await page.getByRole('switch', { name: 'Glass mode' }).first().click();
  await expect(page.locator(NOTE_SELECTOR).first()).toBeVisible({
    timeout: SCAN_TIMEOUT_MS
  });
  await settleAnimations(page);
};

const readLayout = (page: Page) =>
  page.evaluate((selectors) => {
    const round = (value: number) => Math.round(value * 2) / 2;

    return {
      boxes: selectors.map((selector) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect();

        return rect
          ? [
              round(rect.x),
              round(rect.y + window.scrollY),
              round(rect.width),
              round(rect.height)
            ]
          : null;
      }),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    };
  }, LAYOUT_SELECTORS);

for (const path of ['/', '/design']) {
  test(`glass mode does not shift the layout on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    await revealAll(page);

    const before = await readLayout(page);

    await enableGlass(page);
    const enabled = await readLayout(page);

    await page.getByRole('button', { name: 'Скрыть аннотации' }).click();
    await expect(page.locator(NOTE_SELECTOR)).toHaveCount(0);
    const hidden = await readLayout(page);

    await page.getByRole('button', { name: 'Показать аннотации' }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('html')).not.toHaveAttribute('data-glass', 'on');
    const disabled = await readLayout(page);

    expect(enabled.boxes).toEqual(before.boxes);
    expect(hidden.boxes).toEqual(before.boxes);
    expect(disabled.boxes).toEqual(before.boxes);

    for (const state of [before, enabled, hidden, disabled]) {
      expect(state.scrollWidth).toBeLessThanOrEqual(state.innerWidth);
    }
  });
}

for (const width of [1440, 1920]) {
  for (const path of ['/', '/design']) {
    test(`block frames keep equal padding on ${path} at ${width}px`, async ({
      page
    }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(path);
      await revealAll(page);
      await enableGlass(page);

      const gaps = await page.evaluate(() => {
        const VISIBLE_TAGS = new Set([
          'BUTTON',
          'A',
          'INPUT',
          'SELECT',
          'TEXTAREA',
          'IMG',
          'SVG',
          'VIDEO',
          'CANVAS',
          'TABLE'
        ]);

        const isVisibleBox = (element: Element) => {
          const style = getComputedStyle(element);

          if (style.display === 'none' || style.visibility === 'hidden')
            return false;
          if (VISIBLE_TAGS.has(element.tagName.toUpperCase())) return true;

          const hasBorder = ['Top', 'Right', 'Bottom', 'Left'].some(
            (side) =>
              parseFloat(
                style.getPropertyValue(`border-${side.toLowerCase()}-width`)
              ) > 0 &&
              style.getPropertyValue(`border-${side.toLowerCase()}-style`) !==
                'none'
          );
          const background = style.backgroundColor;
          const hasBackground =
            background !== 'transparent' &&
            !/rgba\(.*,\s*0\)$/.test(background);

          return hasBorder || hasBackground;
        };

        return [...document.querySelectorAll('[data-xray-id]')].map((root) => {
          const id = root.getAttribute('data-xray-id') ?? '';
          const rects: DOMRect[] = [];
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

          while (walker.nextNode()) {
            const node = walker.currentNode;

            if (!node.textContent?.trim()) continue;
            if (node.parentElement?.closest('[data-xray-ignore]')) continue;

            const range = document.createRange();

            range.selectNodeContents(node);
            rects.push(range.getBoundingClientRect());
          }

          [root, ...root.querySelectorAll('*')].forEach((element) => {
            if (element.closest('[data-xray-ignore]')) return;
            if (!isVisibleBox(element)) return;

            rects.push(element.getBoundingClientRect());
          });

          const sized = rects.filter(
            (rect) => rect.width > 0 && rect.height > 0
          );
          const left = Math.min(...sized.map((rect) => rect.left));
          const top = Math.min(...sized.map((rect) => rect.top));
          const right = Math.max(...sized.map((rect) => rect.right));
          const bottom = Math.max(...sized.map((rect) => rect.bottom));
          const frame = document
            .querySelector(`[data-glass-frame="${id}"]`)
            ?.getBoundingClientRect();

          return frame
            ? {
                id,
                gaps: [
                  left - frame.left,
                  top - frame.top,
                  frame.right - right,
                  frame.bottom - bottom
                ]
              }
            : { id, gaps: null };
        });
      });

      expect(gaps.length).toBeGreaterThan(0);

      for (const { id, gaps: sides } of gaps) {
        expect(sides, `frame for ${id}`).not.toBeNull();

        const [first, ...rest] = sides ?? [];

        expect(first).toBeGreaterThan(0);

        for (const side of rest) {
          expect(
            Math.abs(side - (first ?? 0)),
            `frame gap for ${id}`
          ).toBeLessThanOrEqual(TOLERANCE_PX);
        }
      }
    });
  }
}

test('annotation cards have no inner scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await enableGlass(page);

  const offenders = await page.evaluate((selector) => {
    const result: string[] = [];

    document.querySelectorAll<HTMLElement>(selector).forEach((card) => {
      if (card.scrollHeight > card.clientHeight)
        result.push(`${card.id} content`);

      card.querySelectorAll<HTMLElement>('*').forEach((element) => {
        const { overflowY } = getComputedStyle(element);

        if (overflowY === 'auto' || overflowY === 'scroll') {
          result.push(`${card.id} ${element.tagName}`);
        }
      });
    });

    return result;
  }, NOTE_SELECTOR);

  expect(offenders).toEqual([]);
});

test('long fields can be expanded and cards stay apart', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await enableGlass(page);

  const toggle = page
    .getByRole('button', { name: 'Показать полностью' })
    .first();

  await expect(toggle).toBeVisible();

  const before = await page.locator(NOTE_SELECTOR).first().boundingBox();

  await toggle.click();
  await expect(
    page.getByRole('button', { name: 'Свернуть' }).first()
  ).toBeVisible();

  const after = await page.locator(NOTE_SELECTOR).first().boundingBox();

  expect(after?.height ?? 0).toBeGreaterThan(before?.height ?? 0);

  const boxes = await page.locator(NOTE_SELECTOR).evaluateAll((cards) =>
    cards
      .map((card) => card.getBoundingClientRect())
      .map((rect) => ({ top: rect.top, bottom: rect.bottom }))
      .sort((a, b) => a.top - b.top)
  );

  boxes.slice(1).forEach((box, index) => {
    expect(box.top).toBeGreaterThanOrEqual(boxes[index]!.bottom);
  });
});

test('one journal record for several blocks gives one card', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await enableGlass(page);

  const describedBy = await page
    .locator('[data-xray-id^="how-"]')
    .evaluateAll((blocks) =>
      blocks.map((block) => block.getAttribute('aria-describedby'))
    );

  expect(new Set(describedBy).size).toBe(1);
  expect(describedBy[0]).toBeTruthy();

  const card = page.locator(`#${describedBy[0]}`);

  await expect(card).toHaveCount(1);
  await expect(card).toContainText('Блоки: 3');
  await expect(page.locator(NOTE_SELECTOR)).toHaveCount(2);
});

test('the dim layer covers text outside blocks and leaves blocks open', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);
  await enableGlass(page);

  const result = await page.evaluate(() => {
    const dim = document.querySelector('[data-glass-dim]');
    const lead = document.querySelector('#how p');
    const header = document.querySelector('[data-site-header]');

    if (!dim || !lead || !header) return null;

    const dimRect = dim.getBoundingClientRect();
    const leadRect = lead.getBoundingClientRect();
    const overlay = dim.closest('aside');
    const cutouts = [...dim.querySelectorAll('mask rect[fill="black"]')].map(
      (rect) => ({
        x: Number(rect.getAttribute('x')),
        y: Number(rect.getAttribute('y')),
        width: Number(rect.getAttribute('width')),
        height: Number(rect.getAttribute('height'))
      })
    );
    const leadTop = leadRect.top + window.scrollY;
    const leadBottom = leadRect.bottom + window.scrollY;

    return {
      covers:
        dimRect.left <= leadRect.left &&
        dimRect.right >= leadRect.right &&
        dimRect.top + window.scrollY <= leadTop &&
        dimRect.bottom + window.scrollY >= leadBottom,
      leadCut: cutouts.some(
        (cut) => cut.y < leadBottom && cut.y + cut.height > leadTop
      ),
      cutoutCount: cutouts.length,
      blockCount: document.querySelectorAll('[data-xray-id]').length,
      overlayZ: Number(getComputedStyle(overlay ?? dim).zIndex),
      headerZ: Number(getComputedStyle(header).zIndex),
      pointerEvents: getComputedStyle(dim).pointerEvents
    };
  });

  expect(result).not.toBeNull();
  expect(result?.covers).toBe(true);
  expect(result?.leadCut).toBe(false);
  expect(result?.cutoutCount).toBe(result?.blockCount);
  expect(result?.headerZ).toBeGreaterThan(result?.overlayZ ?? 0);
  expect(result?.pointerEvents).toBe('none');
});

test('below 1100px cards are replaced by dots', async ({ page }) => {
  await page.setViewportSize({ width: 1099, height: 900 });
  await page.goto('/');
  await page.getByRole('switch', { name: 'Glass mode' }).first().click();

  await expect(
    page.getByRole('button', { name: /Аннотация/ }).first()
  ).toBeVisible({
    timeout: SCAN_TIMEOUT_MS
  });
  await expect(page.locator(NOTE_SELECTOR)).toHaveCount(0);
});
