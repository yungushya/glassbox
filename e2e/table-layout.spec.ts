import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';
import { NARROW_PX, TABLE_WIDTHS } from './matrix';

const TABLE_PATH = '/orders/table';
const DASHBOARD_PATH = '/orders/dashboard';
const CENTER_TOLERANCE_PX = 1;
const WIDTH_TOLERANCE_PX = 0.5;

const openTable = async (page: Page, width: number, query = '') => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${TABLE_PATH}${query}`);
  await revealAll(page);
  await expect(page.locator('tbody tr')).not.toHaveCount(0);
};

const headerWidths = (page: Page) =>
  page
    .locator('thead th')
    .evaluateAll((cells) =>
      cells.map((cell) => cell.getBoundingClientRect().width)
    );

const expectSameWidths = (actual: number[], expected: number[]) => {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((value, index) => {
    expect(Math.abs(value - (expected[index] ?? 0))).toBeLessThanOrEqual(
      WIDTH_TOLERANCE_PX
    );
  });
};

const pageScrollsHorizontally = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

for (const width of TABLE_WIDTHS) {
  test(`table at ${width}px keeps column widths and does not scroll the page`, async ({
    page
  }) => {
    await openTable(page, width);

    const first = await headerWidths(page);

    await page.getByRole('button', { name: 'Вперед' }).click();
    await expect(page).toHaveURL(/page=2/);
    expectSameWidths(await headerWidths(page), first);

    await page.getByRole('button', { name: /Бюджет/ }).click();
    await expect(page).toHaveURL(/sort=budget/);
    expectSameWidths(await headerWidths(page), first);

    await page.getByRole('button', { name: /Статус/ }).click();
    await expect(page).toHaveURL(/sort=status/);
    expectSameWidths(await headerWidths(page), first);

    expect(await pageScrollsHorizontally(page)).toBe(false);
  });
}

for (const width of [NARROW_PX, 768]) {
  test(`status cells at ${width}px do not wrap`, async ({ page }) => {
    await openTable(page, width, '?sort=status');

    const badges = page.locator('tbody [data-status]');
    const count = await badges.count();

    expect(count).toBeGreaterThan(0);

    for (let index = 0; index < count; index += 1) {
      const badge = badges.nth(index);
      const box = await badge.boundingBox();

      expect(box).not.toBeNull();
      expect(box?.height ?? 0).toBeLessThan(40);
    }
  });
}

test('status badge text is centered in its tag and has no icon', async ({
  page
}) => {
  await openTable(page, 1440);

  const badges = page.locator('tbody [data-status]');
  const count = await badges.count();
  const seen = new Set<string>();

  for (let index = 0; index < count; index += 1) {
    const badge = badges.nth(index);

    seen.add((await badge.getAttribute('data-status')) ?? '');
    await expect(badge.locator('svg')).toHaveCount(0);

    const offset = await badge.evaluate((node) => {
      const range = document.createRange();

      range.selectNodeContents(node);

      const text = range.getBoundingClientRect();
      const box = node.getBoundingClientRect();

      return Math.abs(text.top + text.height / 2 - (box.top + box.height / 2));
    });

    expect(offset).toBeLessThanOrEqual(CENTER_TOLERANCE_PX);
  }

  expect(seen.size).toBeGreaterThan(1);
});

test('dashboard charts have no native title tooltips and round legend markers', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(DASHBOARD_PATH);
  await revealAll(page);

  const charts = page.locator('[data-testid^="dashboard-chart-"]');

  await expect(charts).toHaveCount(3);
  await expect(page.locator('.recharts-surface')).toHaveCount(3);

  const titled = await charts.evaluateAll(
    (nodes) =>
      nodes.flatMap((node) =>
        [...node.querySelectorAll('[title], svg title')]
          .filter(
            (found) => found.getAttribute('title') !== null || found.textContent
          )
          .map((found) => found.tagName)
      ).length
  );

  expect(titled).toBe(0);

  const swatch = page
    .getByRole('list', { name: 'Легенда' })
    .locator('svg')
    .first();
  const box = await swatch.boundingBox();

  expect(box).not.toBeNull();
  expect(box?.width).toBeCloseTo(box?.height ?? 0, 1);
  expect(
    await swatch.evaluate((node) => getComputedStyle(node).borderRadius)
  ).not.toBe('0px');
});

test('english table keeps results line short and page unscrolled', async ({
  page
}) => {
  await page.setViewportSize({ width: NARROW_PX, height: 900 });
  await page.goto(`/en${TABLE_PATH}`);
  await revealAll(page);

  await expect(page.getByTestId('order-table-results')).toHaveText(
    /^Requests found: \d+$/
  );
  expect(await pageScrollsHorizontally(page)).toBe(false);
});
