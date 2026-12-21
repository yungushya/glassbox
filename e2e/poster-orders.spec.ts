import { expect, type Page, test } from '@playwright/test';

import { chooseTopic, openOrderForm } from './helpers/orderForm';
import { revealAll } from './helpers/revealAll';
import { getToast } from './helpers/toast';

const CHART_TITLES = [
  'Посетители по времени',
  'Заказы по типам',
  'Откуда приходят посетители'
] as const;

const surfaceOf = (page: Page, id: string) =>
  page.locator(`#${id}`).getAttribute('data-surface');

test('order pages are built from poster layers', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('/orders/form');
  expect(await surfaceOf(page, 'order-brief')).toBe('cobalt');
  expect(await surfaceOf(page, 'order-form')).toBe('lime');

  await page.goto('/orders/dashboard');
  expect(await surfaceOf(page, 'order-dashboard-brief')).toBe('cobalt');
  expect(await surfaceOf(page, 'order-dashboard-work')).toBeNull();
  expect(await surfaceOf(page, 'order-dashboard-charts')).toBeNull();

  await page.goto('/orders/table');
  expect(await surfaceOf(page, 'order-table-work')).toBe('paper');

  const header = page.locator('thead th').first();
  const background = await header.evaluate(
    (node) => getComputedStyle(node).backgroundColor
  );

  expect(background).toBe('rgb(10, 12, 36)');
});

test('table keeps fixed columns, no wrapping except the client column', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/orders/table');
  await revealAll(page);

  const wraps = await page.evaluate(() => {
    const cells = [...document.querySelectorAll('tbody tr:first-child td')];

    return cells.map((cell, index) => ({
      index,
      nowrap: getComputedStyle(cell).whiteSpace === 'nowrap'
    }));
  });

  expect(wraps.filter((cell) => cell.index !== 1).every((c) => c.nowrap)).toBe(
    true
  );
  expect(wraps.find((cell) => cell.index === 1)?.nowrap).toBe(false);
  await expect(page.getByTestId('order-table-results')).toHaveText(
    /Найдено заявок: \d+/
  );
});

for (const width of [768]) {
  test(`dashboard summary tiles fit at ${width}px without inner borders`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/orders/dashboard');
    await revealAll(page);

    const tiles = page.locator('[data-metric]');

    await expect(tiles).toHaveCount(5);

    const report = await page.evaluate(() => {
      const items = [...document.querySelectorAll('[data-metric]')];
      const boxes = items.map((item) => item.getBoundingClientRect());
      const overflowing = items.flatMap((item) =>
        [...item.querySelectorAll('p')].filter(
          (node) => node.scrollWidth > node.clientWidth + 1
        )
      ).length;
      const list = document.querySelector('[data-testid="dashboard-metrics"]');

      return {
        overflowing,
        tops: boxes.map((box) => Math.round(box.top)),
        lefts: boxes.map((box) => Math.round(box.left)),
        widths: boxes.map((box) => Math.round(box.width)),
        listBorder: list ? getComputedStyle(list).borderTopWidth : '',
        pageFits:
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth
      };
    });

    expect(report.overflowing).toBe(0);
    expect(report.pageFits).toBe(true);
    expect(report.listBorder).toBe('0px');
    expect(report.tops[0]).toBe(report.tops[1]);

    expect(report.tops[1]).toBe(report.tops[2]);
    expect(report.tops[3]).toBe(report.tops[4]);
    expect(report.tops[3]).toBeGreaterThan(report.tops[2] ?? 0);
  });
}

test('chart tooltips carry data and never a chart title', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/orders/dashboard');
  await revealAll(page);
  await page.waitForTimeout(800);

  const cards = ['visits', 'topics', 'channels'] as const;
  const shapes = {
    visits: '.recharts-wrapper',
    topics: '.recharts-bar-rectangle',
    channels: '.recharts-wrapper'
  } as const;

  for (const name of cards) {
    const card = page.locator(`[data-testid="dashboard-chart-${name}"]`);
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);

    const box = await card.locator(shapes[name]).first().boundingBox();

    if (!box) throw new Error('chart shape has no box');

    const spot =
      name === 'channels'
        ? await card
            .locator('.recharts-wrapper')
            .first()
            .evaluate((node) => {
              const rect = node.getBoundingClientRect();
              const cx = rect.left + rect.width / 2;
              const cy = rect.top + rect.height / 2;

              for (let step = 4; step < rect.height / 2; step += 2) {
                const found = document.elementFromPoint(cx + step, cy);

                if (found?.classList.contains('recharts-sector')) {
                  return { x: cx + step + 4, y: cy };
                }
              }

              return { x: cx, y: cy };
            })
        : { x: box.x + box.width / 2, y: box.y + box.height / 2 };

    await page.mouse.move(spot.x - 30, spot.y);
    await page.mouse.move(spot.x, spot.y, { steps: 6 });

    const tooltip = card.locator('.recharts-tooltip-wrapper');

    await expect(tooltip).toContainText(/\d/);

    const text = await tooltip.innerText();

    for (const title of CHART_TITLES) {
      expect(text).not.toContain(title);
    }
  }
});

test('legend markers are circles', async ({ page }) => {
  await page.goto('/orders/dashboard');
  await revealAll(page);

  const swatches = page.getByRole('list', { name: 'Легенда' }).locator('svg');

  await expect(swatches).toHaveCount(4);

  for (const index of [0, 1, 2, 3]) {
    const radius = await swatches
      .nth(index)
      .evaluate((node) => getComputedStyle(node).borderRadius);

    expect(radius).not.toBe('0px');
  }
});

test('success toast is styled as a poster block', async ({ page }) => {
  await openOrderForm(page);
  await page.getByLabel('Имя').fill('Анна Петрова');
  await page.getByLabel('Почта').fill('anna@example.com');
  await chooseTopic(page, 'Новый сайт');
  await page.getByText('Согласие на обработку введенных данных').click();
  await page.getByRole('button', { name: 'Отправить заявку' }).click();

  const toast = getToast(page);

  await expect(toast).toBeVisible();

  const style = await toast.evaluate((node) => {
    const computed = getComputedStyle(node);

    return {
      border: computed.borderTopWidth,
      shadow: computed.boxShadow,
      background: computed.backgroundColor
    };
  });

  expect(style.border).toBe('3px');
  expect(style.shadow).not.toBe('none');
  expect(style.background).toBe('rgb(34, 54, 255)');
});

for (const locale of [
  { prefix: '', home: 'На главную' },
  { prefix: '/en', home: 'Home' }
]) {
  test(`404 keeps the side panel on poster layer ${locale.prefix || 'ru'}`, async ({
    page
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    const response = await page.goto(`${locale.prefix}/nope`);

    expect(response?.status()).toBe(404);
    expect(await surfaceOf(page, 'not-found')).toBe('cobalt');

    const header = page.locator('header[data-site-header]');

    await expect(header).toBeVisible();

    const box = await header.boundingBox();

    expect(box?.x).toBe(0);
    expect(box?.width).toBeLessThan(120);
    await expect(
      page.getByRole('main').getByRole('link', { name: locale.home })
    ).toBeVisible();
  });
}

test('removed addresses look the same as missing ones', async ({ page }) => {
  await page.goto('/nope');

  const missing = await page.locator('main').innerText();

  await page.goto('/stack');

  expect(await page.locator('main').innerText()).toBe(missing);
  expect(await surfaceOf(page, 'not-found')).toBe('cobalt');
});

for (const width of [320, 390]) {
  test(`dashboard kpi is one column and period stays on one row at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/orders/dashboard');
    await revealAll(page);

    const report = await page.evaluate(() => {
      const rect = (node: Element) => node.getBoundingClientRect();
      const tiles = [...document.querySelectorAll('[data-metric]')].map(rect);
      const period = [
        ...document.querySelectorAll(
          '[aria-labelledby="dashboard-period-label"] button'
        )
      ].map(rect);

      return {
        lefts: tiles.map((box) => Math.round(box.left)),
        tops: tiles.map((box) => Math.round(box.top)),
        periodTops: period.map((box) => Math.round(box.top)),
        periodRight: Math.max(...period.map((box) => box.right)),
        periodHeights: period.map((box) => Math.round(box.height)),
        width: window.innerWidth
      };
    });

    expect(new Set(report.lefts).size).toBe(1);
    expect(report.tops).toEqual([...report.tops].sort((a, b) => a - b));
    expect(new Set(report.tops).size).toBe(report.tops.length);
    expect(report.periodTops).toHaveLength(3);
    expect(new Set(report.periodTops).size).toBe(1);
    expect(report.periodRight).toBeLessThanOrEqual(report.width);
    expect(Math.min(...report.periodHeights)).toBeGreaterThanOrEqual(44);
  });
}
