import { expect, type Page, test } from '@playwright/test';

import { enableGlass, NOTE_SELECTOR } from './helpers/glass';
import { revealAll } from './helpers/revealAll';

const CURSOR = '[data-poster-cursor]';
const RAIL_WIDTHS = [1024, 1280, 1440, 1920, 2560] as const;
const CURSOR_TOLERANCE_PX = 3;
const CENTER_TOLERANCE_PX = 1.5;
const SEAM_TOLERANCE_PX = 0.5;
const INTERACTIVE =
  'a[href]:visible, button:visible, input:visible, [role="combobox"]:visible';
const MAX_PER_PAGE = 8;

const readOffset = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([px, py]) => {
      const node = document.querySelector<HTMLElement>('[data-poster-cursor]');

      if (!node) return Number.POSITIVE_INFINITY;

      const rect = node.getBoundingClientRect();

      return Math.hypot(
        rect.left + rect.width / 2 - (px ?? 0),
        rect.top + rect.height / 2 - (py ?? 0)
      );
    },
    [x, y]
  );

const hoverAll = async (page: Page, path: string) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  await revealAll(page);

  const items = page.locator(INTERACTIVE);
  const count = Math.min(await items.count(), 40);
  const checked: string[] = [];

  for (let index = 0; index < count && checked.length < MAX_PER_PAGE; index++) {
    const item = items.nth(index);

    await item.scrollIntoViewIfNeeded();

    const box = await item.boundingBox();

    if (!box || box.width < 4 || box.height < 4) continue;

    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    if (x < 0 || y < 0 || x > 1440 || y > 900) continue;

    await page.mouse.move(Math.max(x - 60, 1), Math.max(y - 60, 1));
    await page.mouse.move(x, y, { steps: 4 });
    await expect
      .poll(() => readOffset(page, x, y), { timeout: 4000 })
      .toBeLessThanOrEqual(CURSOR_TOLERANCE_PX);
    checked.push(`${path}#${index}`);
  }

  return checked;
};

test('cursor ring follows the pointer over interactive elements', async ({
  page
}) => {
  const home = await hoverAll(page, '/');
  const orders = await hoverAll(page, '/orders');

  expect(home.length).toBeGreaterThanOrEqual(5);
  expect(orders.length).toBeGreaterThanOrEqual(3);
  expect(home.length + orders.length).toBeGreaterThanOrEqual(10);
  await expect(page.locator(CURSOR)).toHaveAttribute('data-hot', /true|false/);
});

test('cursor ring stays on the pointer while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 900);
  await page.mouse.move(702, 452);
  await expect
    .poll(() => readOffset(page, 702, 452), { timeout: 4000 })
    .toBeLessThanOrEqual(CURSOR_TOLERANCE_PX);
});

for (const width of RAIL_WIDTHS) {
  test(`rail content is centered and has no seams at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await revealAll(page);

    const report = await page.evaluate(() => {
      const rail = document.querySelector<HTMLElement>('[data-site-header]');

      if (!rail) throw new Error('rail not found');

      const rect = rail.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(rail).borderRightWidth);
      const center = (rect.width - border) / 2;
      const items = Array.from(rail.querySelectorAll('a, button, nav a > span'))
        .filter((item) => item.getBoundingClientRect().width > 0)
        .map((item) => {
          const box = item.getBoundingClientRect();

          return box.left + box.width / 2 - center;
        });
      const labels = Array.from(rail.querySelectorAll('nav a')).map(
        (link) => link.scrollWidth <= link.clientWidth + 1
      );
      const edges = Array.from(
        document.querySelectorAll('main section, [data-marquee], footer')
      ).map((block) => block.getBoundingClientRect().left - rect.right);

      return { items, labels, edges };
    });

    expect(report.items.length).toBeGreaterThan(3);
    for (const offset of report.items) {
      expect(Math.abs(offset)).toBeLessThanOrEqual(CENTER_TOLERANCE_PX);
    }

    expect(report.labels.every(Boolean)).toBe(true);
    expect(report.edges.length).toBeGreaterThan(3);
    for (const edge of report.edges) {
      expect(Math.abs(edge)).toBeLessThanOrEqual(SEAM_TOLERANCE_PX);
    }
  });
}

test('footer and rail share one background', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);

  const colors = await page.evaluate(() => ({
    rail: getComputedStyle(
      document.querySelector('[data-site-header]') as Element
    ).backgroundColor,
    footer: getComputedStyle(document.querySelector('footer') as Element)
      .backgroundColor
  }));

  expect(colors.footer).toBe(colors.rail);
});

test('there is no theme switch and the theme stays single', async ({
  page
}) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await revealAll(page);

    await expect(page.getByRole('button', { name: /тем/i })).toHaveCount(0);

    const bg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );

    expect(bg).toBe('rgb(10, 12, 36)');
  }
});

for (const path of ['/', '/orders', '/orders/table']) {
  test(`no section number circles outside glass mode on ${path}`, async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    await revealAll(page);

    await expect(page.locator('main [data-active]')).toHaveCount(0);
  });
}

test('glass mode markers still appear while scanning', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);
  await enableGlass(page);

  await expect(page.locator('[data-glass-layer]')).toHaveCount(1);
  await expect(page.locator(NOTE_SELECTOR).first()).toBeVisible({
    timeout: 20_000
  });
});
