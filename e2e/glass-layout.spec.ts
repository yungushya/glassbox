import { expect, type Page, test } from '@playwright/test';

import { CARDS_PX, DESKTOP_MIN_PX, waitScanDone } from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';
import { RAIL_PX, SITE_PATHS } from './matrix';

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
  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();
  await waitScanDone(page);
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

for (const path of SITE_PATHS) {
  test(`glass mode does not shift the layout on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: CARDS_PX, height: 900 });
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

for (const width of [DESKTOP_MIN_PX]) {
  for (const path of SITE_PATHS) {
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

        interface IBox {
          left: number;
          top: number;
          right: number;
          bottom: number;
          width: number;
          height: number;
        }

        const clipToScrollers = (
          start: Element | null,
          rect: DOMRect,
          root: Element
        ): IBox | null => {
          let { left, top, right, bottom } = rect;

          for (
            let node = start;
            node && root.contains(node);
            node = node.parentElement
          ) {
            const style = getComputedStyle(node);

            if (style.overflowX === 'visible' && style.overflowY === 'visible')
              continue;

            const box = node.getBoundingClientRect();

            left = Math.max(left, box.left);
            top = Math.max(top, box.top);
            right = Math.min(right, box.right);
            bottom = Math.min(bottom, box.bottom);
          }

          if (right <= left || bottom <= top) return null;

          return {
            left,
            top,
            right,
            bottom,
            width: right - left,
            height: bottom - top
          };
        };

        return [...document.querySelectorAll('[data-xray-id]')].map((root) => {
          const id = root.getAttribute('data-xray-id') ?? '';
          const rects: IBox[] = [];
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

          while (walker.nextNode()) {
            const node = walker.currentNode;

            if (!node.textContent?.trim()) continue;
            if (node.parentElement?.closest('[data-xray-ignore]')) continue;
            if (
              node.parentElement &&
              getComputedStyle(node.parentElement).visibility === 'hidden'
            ) {
              continue;
            }

            const range = document.createRange();

            range.selectNodeContents(node);

            const clipped = clipToScrollers(
              node.parentElement,
              range.getBoundingClientRect(),
              root
            );

            if (clipped) rects.push(clipped);
          }

          [root, ...root.querySelectorAll('*')].forEach((element) => {
            if (element.closest('[data-xray-ignore]')) return;
            if (!isVisibleBox(element)) return;

            const clipped = clipToScrollers(
              element === root ? null : element.parentElement,
              element.getBoundingClientRect(),
              root
            );

            if (clipped) rects.push(clipped);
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

test('collapsed cards have no inner scroll when they fit the page', async ({
  page
}) => {
  await page.setViewportSize({ width: 2560, height: 1080 });
  await page.goto('/');
  await enableGlass(page);

  const offenders = await page.evaluate((selector) => {
    const result: string[] = [];

    document.querySelectorAll<HTMLElement>(selector).forEach((card) => {
      card
        .querySelectorAll<HTMLElement>('[data-lenis-prevent]')
        .forEach((body) => {
          if (body.scrollHeight > body.clientHeight + 1) result.push(card.id);
        });
    });

    return result;
  }, NOTE_SELECTOR);

  expect(offenders).toEqual([]);
});

test('long fields can be expanded and cards stay apart', async ({ page }) => {
  await page.setViewportSize({ width: CARDS_PX, height: 900 });
  await page.goto('/');
  await enableGlass(page);

  await page
    .locator(NOTE_SELECTOR)
    .first()
    .getByRole('button', { name: 'Кратко' })
    .click();

  const toggle = page
    .getByRole('button', { name: 'Показать полностью' })
    .first();

  await expect(toggle).toBeVisible();

  const readContent = () =>
    page
      .locator(NOTE_SELECTOR)
      .first()
      .locator('[data-lenis-prevent]')
      .evaluate((node) => node.scrollHeight);
  const before = await readContent();

  await toggle.click();
  await expect(
    page.getByRole('button', { name: 'Свернуть' }).first()
  ).toBeVisible();

  await expect.poll(readContent).toBeGreaterThan(before);

  await settleAnimations(page);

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

test('one journal record gives one card with a matching block count', async ({
  page
}) => {
  await page.setViewportSize({ width: CARDS_PX, height: 900 });
  await page.goto('/');
  await enableGlass(page);

  const cards = await page.locator(NOTE_SELECTOR).evaluateAll((nodes) =>
    nodes.map((node) => ({
      id: node.id,
      count: node.getAttribute('data-block-count'),
      linked: document.querySelectorAll(
        `[data-xray-id][aria-describedby="${node.id}"]`
      ).length
    }))
  );

  expect(cards.length).toBeGreaterThan(0);

  for (const card of cards) {
    expect(card.linked, card.id).toBeGreaterThan(0);
    expect(card.count, card.id).toBe(String(card.linked));
  }
});

test('adjacent steps of one record are a single block', async ({ page }) => {
  await page.setViewportSize({ width: CARDS_PX, height: 900 });
  await page.goto('/');
  await enableGlass(page);

  await expect(page.locator('#how [data-xray-id]')).toHaveCount(1);
  await expect(page.locator('#how li[data-xray-id]')).toHaveCount(0);
  await expect(page.locator('[data-glass-frame]')).toHaveCount(
    await page.locator('[data-xray-id]').count()
  );
});

for (const width of [DESKTOP_MIN_PX, 1440]) {
  test(`cards lie over the page without shifting it at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await revealAll(page);

    const before = await readLayout(page);

    await enableGlass(page);

    const after = await readLayout(page);

    expect(after.boxes).toEqual(before.boxes);
    expect(after.scrollWidth).toBeLessThanOrEqual(after.innerWidth);

    const result = await page.evaluate((selector) => {
      const cards = [...document.querySelectorAll<HTMLElement>(selector)];

      return {
        widths: cards.map((card) => card.getBoundingClientRect().width),
        isOpaque: cards.every(
          (card) =>
            !/rgba\(.*,\s*0\)$/.test(getComputedStyle(card).backgroundColor)
        )
      };
    }, NOTE_SELECTOR);

    expect(result.isOpaque).toBe(true);
    expect(result.widths.length).toBeGreaterThan(0);

    const expected = Math.min(
      560,
      Math.max(340, 340 + (width - RAIL_PX - 1024) * 0.24)
    );

    for (const cardWidth of result.widths) {
      expect(Math.abs(cardWidth - expected)).toBeLessThanOrEqual(2);
    }
  });
}

test('cards are wider on large screens than near the desktop threshold', async ({
  page
}) => {
  const widths: number[] = [];

  for (const width of [DESKTOP_MIN_PX, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await enableGlass(page);

    const box = await page.locator(NOTE_SELECTOR).first().boundingBox();

    widths.push(box?.width ?? 0);
  }

  expect(widths[0]).toBeLessThanOrEqual(345);
  expect(widths[1]).toBeGreaterThanOrEqual(540);
  expect(widths[1]).toBeLessThanOrEqual(562);
});

for (const [width, height] of [
  [DESKTOP_MIN_PX, 900],
  [1440, 1000]
] as const) {
  test(`expanding every field never grows the document or enters the footer at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await revealAll(page);
    await enableGlass(page);

    const before = await page.evaluate(
      () => document.documentElement.scrollHeight
    );
    const toggles = page.locator(
      `${NOTE_SELECTOR} button[aria-expanded="false"]`
    );

    for (let guard = 0; guard < 40 && (await toggles.count()) > 0; guard += 1) {
      await toggles.first().click();
    }

    await expect(toggles).toHaveCount(0);
    await settleAnimations(page);

    const result = await page.evaluate((selector) => {
      const main = document.querySelector('main')?.getBoundingClientRect();
      const footer = document.querySelector('footer')?.getBoundingClientRect();

      return {
        scrollHeight: document.documentElement.scrollHeight,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        mainBottom: (main?.bottom ?? 0) + window.scrollY,
        footerTop: (footer?.top ?? 0) + window.scrollY,
        cards: [...document.querySelectorAll<HTMLElement>(selector)].map(
          (card) => {
            const box = card.getBoundingClientRect();

            return {
              id: card.id,
              bottom: box.bottom + window.scrollY,
              height: box.height
            };
          }
        )
      };
    }, NOTE_SELECTOR);

    expect(result.scrollHeight).toBe(before);
    expect(result.scrollWidth).toBeLessThanOrEqual(result.innerWidth);

    for (const card of result.cards) {
      expect(card.bottom, card.id).toBeLessThanOrEqual(result.mainBottom + 1);
      expect(card.bottom, card.id).toBeLessThanOrEqual(result.footerTop + 1);
    }
  });
}

const expandOverflowingCard = async (page: Page, striped = false) => {
  const cards = page.locator(NOTE_SELECTOR);
  const count = await cards.count();

  for (let index = 0; index < count; index += 1) {
    const toggles = cards.nth(index).locator('button[aria-expanded="false"]');

    for (let guard = 0; guard < 20 && (await toggles.count()) > 0; guard += 1) {
      await toggles.first().click();
    }
  }

  await settleAnimations(page);

  const index = await cards.evaluateAll(
    (nodes, withStripes) =>
      nodes.findIndex((node) => {
        const body = node.querySelector<HTMLElement>('[data-lenis-prevent]');

        if (!body || body.scrollHeight <= body.clientHeight) return false;

        return (
          !withStripes ||
          node
            .getAnimations({ subtree: true })
            .some(
              (animation) =>
                animation.effect?.getComputedTiming().iterations === Infinity
            )
        );
      }),
    striped
  );

  return cards.nth(Math.max(index, 0));
};

test('an expanded card scrolls inside itself and stays within the page', async ({
  page
}) => {
  await page.setViewportSize({ width: CARDS_PX, height: 900 });
  await page.goto('/orders/form');
  await enableGlass(page);

  const card = await expandOverflowingCard(page);

  const result = await card.evaluate((node) => {
    const body = node.querySelector<HTMLElement>('[data-lenis-prevent]');
    const main = document.querySelector('main')?.getBoundingClientRect();
    const box = node.getBoundingClientRect();

    return {
      overflow: body ? body.scrollHeight - body.clientHeight : 0,
      overflowY: body ? getComputedStyle(body).overflowY : '',
      bottom: box.bottom + window.scrollY,
      mainBottom: (main?.bottom ?? 0) + window.scrollY
    };
  });

  expect(result.overflowY).toBe('auto');
  expect(result.overflow).toBeGreaterThan(0);
  expect(result.bottom).toBeLessThanOrEqual(result.mainBottom + 1);
});

test('an expanded card with a striped tag scrolls and stops settling', async ({
  page
}) => {
  await page.setViewportSize({ width: CARDS_PX, height: 900 });
  await page.goto('/orders/table');
  await enableGlass(page);

  const card = await expandOverflowingCard(page, true);

  const body = card.locator('[data-lenis-prevent]');

  const hasStripes = await card.evaluate((node) =>
    node
      .getAnimations({ subtree: true })
      .some(
        (animation) =>
          animation.effect?.getComputedTiming().iterations === Infinity
      )
  );

  expect(hasStripes).toBe(true);

  await expect
    .poll(() => body.evaluate((node) => node.hasAttribute('data-settling')), {
      timeout: 1000
    })
    .toBe(false);

  await body.hover();
  await page.mouse.wheel(0, 300);

  await expect
    .poll(() => body.evaluate((node) => node.scrollTop))
    .toBeGreaterThan(0);
});

test('cards, frames and the sheet use the radius token', async ({ page }) => {
  await page.setViewportSize({ width: CARDS_PX, height: 900 });
  await page.goto('/');
  await enableGlass(page);

  const radii = await page.evaluate((selector) => {
    const probe = document.createElement('div');

    probe.className = 'rounded-lg';
    document.body.append(probe);

    const token = getComputedStyle(probe).borderTopLeftRadius;

    probe.remove();

    return {
      token,
      cards: [...document.querySelectorAll<HTMLElement>(selector)].map(
        (card) => getComputedStyle(card).borderTopLeftRadius
      )
    };
  }, NOTE_SELECTOR);

  expect(radii.token).not.toBe('0px');

  for (const radius of radii.cards) expect(radius).toBe(radii.token);
});

test('the dim layer covers text outside blocks and leaves blocks open', async ({
  page
}) => {
  await page.setViewportSize({ width: CARDS_PX, height: 900 });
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

test('below the desktop threshold cards are replaced by dots', async ({
  page
}) => {
  await page.setViewportSize({ width: DESKTOP_MIN_PX - 1, height: 900 });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();

  await expect(
    page.getByRole('button', { name: /Как сделано/ }).first()
  ).toBeVisible({
    timeout: SCAN_TIMEOUT_MS
  });
  await expect(page.locator(NOTE_SELECTOR)).toHaveCount(0);
});

test('below the desktop threshold the note button is a labelled 44px target', async ({
  page
}) => {
  await page.setViewportSize({ width: DESKTOP_MIN_PX - 1, height: 900 });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();

  const button = page.getByRole('button', { name: /Как сделано/ }).first();

  await expect(button).toBeVisible({ timeout: SCAN_TIMEOUT_MS });
  await expect(button).toContainText('Как сделано');
  await expect(button).toHaveAccessibleName(/блок «.+»/);

  const box = await button.boundingBox();

  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);

  await page.keyboard.press('Shift');
  await button.focus();

  const outline = await button.evaluate((node) => {
    const style = getComputedStyle(node);

    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });

  expect(outline.style).not.toBe('none');
  expect(outline.width).toBeGreaterThan(0);

  await button.click();

  const sheet = page.getByRole('dialog');

  await expect(sheet).toBeVisible();

  const sheetRadius = await sheet.evaluate(
    (node) => getComputedStyle(node).borderTopLeftRadius
  );

  expect(sheetRadius).not.toBe('0px');
});
