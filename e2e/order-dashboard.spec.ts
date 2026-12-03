import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const DASHBOARD_PATH = '/orders/dashboard';
const WIDTHS = [375, 480, 540, 768, 1100, 1440, 1920] as const;
const PERIODS = ['7 дней', '30 дней', '90 дней'] as const;

const openDashboard = async (page: Page) => {
  await page.goto(DASHBOARD_PATH);
  await revealAll(page);
  await expect(page.locator('.recharts-wrapper')).toHaveCount(3);
};

const toNumber = (text: string) => Number(text.replace(/\D/g, ''));

const readMetric = async (page: Page, key: string) =>
  toNumber(
    await page.locator(`[data-metric="${key}"] [data-metric-value]`).innerText()
  );

const openData = async (page: Page, testId: string) => {
  const card = page.getByTestId(testId);
  const toggle = card.getByRole('button', { name: /данные/ });

  if ((await toggle.getAttribute('aria-expanded')) !== 'true') {
    await toggle.click();
  }

  return card.getByRole('table');
};

const readColumn = async (page: Page, testId: string, column: number) => {
  const table = await openData(page, testId);

  return (
    await table.locator(`tbody tr td:nth-child(${column})`).allInnerTexts()
  ).map(toNumber);
};

const sum = (values: readonly number[]) =>
  values.reduce((total, value) => total + value, 0);

const readChartTexts = (page: Page, testId: string) =>
  page
    .getByTestId(testId)
    .locator('svg text')
    .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));

const setPeriod = async (page: Page, name: (typeof PERIODS)[number]) => {
  await page.getByRole('button', { name }).click();
  await expect(page.getByRole('button', { name })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
};

test('orders page leads to the dashboard order', async ({ page }) => {
  await page.goto('/orders');

  await page.getByRole('link', { name: 'Открыть заказ' }).nth(2).click();

  await expect(page).toHaveURL(DASHBOARD_PATH);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('dashboard shows metrics, period control and three charts', async ({
  page
}) => {
  await openDashboard(page);

  await expect(page.locator('[data-metric]')).toHaveCount(5);

  for (const name of PERIODS) {
    await expect(page.getByRole('button', { name })).toBeVisible();
  }

  await expect(page.getByRole('button', { name: '30 дней' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );

  for (const testId of [
    'dashboard-chart-visits',
    'dashboard-chart-topics',
    'dashboard-chart-channels'
  ]) {
    const card = page.getByTestId(testId);

    await expect(card.getByRole('heading', { level: 3 })).toBeVisible();
    await expect(card.locator('svg[role="application"]')).toHaveCount(1);
  }
});

for (const period of PERIODS) {
  test(`cards and charts agree on the ${period} period`, async ({ page }) => {
    await openDashboard(page);
    await setPeriod(page, period);

    const visits = await readMetric(page, 'visits');
    const orders = await readMetric(page, 'orders');

    expect(visits).toBeGreaterThan(0);
    expect(orders).toBeGreaterThan(0);

    await expect
      .poll(async () =>
        sum(await readColumn(page, 'dashboard-chart-visits', 2))
      )
      .toBe(visits);
    await expect
      .poll(async () =>
        sum(await readColumn(page, 'dashboard-chart-topics', 2))
      )
      .toBe(orders);
    await expect
      .poll(async () =>
        sum(await readColumn(page, 'dashboard-chart-channels', 2))
      )
      .toBe(visits);

    const topicValues = (
      await readColumn(page, 'dashboard-chart-topics', 2)
    ).map(String);

    await expect
      .poll(async () => {
        const texts = (
          await readChartTexts(page, 'dashboard-chart-topics')
        ).map((text) => String(toNumber(text)));

        return topicValues.every((value) => texts.includes(value));
      })
      .toBe(true);
  });
}

test('switching the period changes numbers and chart size', async ({
  page
}) => {
  await openDashboard(page);

  await setPeriod(page, '7 дней');
  const shortVisits = await readMetric(page, 'visits');
  const shortRows = await readColumn(page, 'dashboard-chart-visits', 2);

  await setPeriod(page, '90 дней');
  const longVisits = await readMetric(page, 'visits');
  const longRows = await readColumn(page, 'dashboard-chart-visits', 2);

  expect(longVisits).toBeGreaterThan(shortVisits);
  expect(longRows.length).not.toBe(shortRows.length);
  await expect(page.getByTestId('dashboard-status')).toContainText('90 дней');
});

test('period control works from the keyboard and shows focus', async ({
  page
}) => {
  await openDashboard(page);

  const target = page.getByRole('button', { name: '7 дней' });

  for (let step = 0; step < 40; step += 1) {
    await page.keyboard.press('Tab');

    if (
      await target.evaluate((element) => element === document.activeElement)
    ) {
      break;
    }
  }

  await expect(target).toBeFocused();

  const outline = await target.evaluate((element) => {
    const style = getComputedStyle(element);

    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });

  expect(outline.style).not.toBe('none');
  expect(outline.width).toBeGreaterThan(0);

  await page.keyboard.press('Enter');
  await expect(target).toHaveAttribute('aria-pressed', 'true');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: '30 дней' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

test('chart values are readable with arrow keys', async ({ page }) => {
  await openDashboard(page);

  const chart = page
    .getByTestId('dashboard-chart-visits')
    .locator('svg[role="application"]');

  await chart.focus();
  await page.keyboard.press('ArrowRight');

  await expect(
    page.getByTestId('dashboard-chart-visits').getByText(/Посетители: \d/)
  ).toBeVisible();
});

test('data table opens and closes with a button', async ({ page }) => {
  await openDashboard(page);

  const card = page.getByTestId('dashboard-chart-channels');
  const toggle = card.getByRole('button', { name: 'Показать данные' });

  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(card.getByRole('table')).toHaveCount(0);

  await toggle.focus();
  await page.keyboard.press('Enter');

  await expect(
    card.getByRole('button', { name: 'Скрыть данные' })
  ).toHaveAttribute('aria-expanded', 'true');
  await expect(card.getByRole('table')).toBeVisible();
  await expect(
    card.getByRole('columnheader', { name: 'Источник' })
  ).toBeVisible();
  await expect(card.locator('tbody tr')).toHaveCount(4);
});

for (const width of WIDTHS) {
  test(`dashboard fits ${width}px without overlapping chart labels`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openDashboard(page);

    for (const period of PERIODS) {
      await setPeriod(page, period);
      await page.waitForTimeout(600);

      const result = await page.evaluate(() => {
        const overlaps: string[] = [];

        document.querySelectorAll('.recharts-wrapper svg').forEach((svg) => {
          const boxes = Array.from(svg.querySelectorAll('text')).map(
            (text) => ({
              text: text.textContent ?? '',
              rect: text.getBoundingClientRect()
            })
          );

          boxes.forEach((first, i) => {
            boxes.slice(i + 1).forEach((second) => {
              const a = first.rect;
              const b = second.rect;

              if (
                a.left < b.right &&
                b.left < a.right &&
                a.top < b.bottom &&
                b.top < a.bottom
              ) {
                overlaps.push(`${first.text} / ${second.text}`);
              }
            });
          });
        });

        const wrappers = Array.from(
          document.querySelectorAll('.recharts-wrapper')
        ).map((wrapper) => wrapper.getBoundingClientRect().right);

        return {
          overlaps,
          wrappers,
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth
        };
      });

      expect(result.overlaps).toEqual([]);
      expect(result.scroll).toBeLessThanOrEqual(result.client);

      for (const right of result.wrappers) {
        expect(right).toBeLessThanOrEqual(result.client);
      }
    }
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`dashboard has no axe violations in ${colorScheme} theme`, async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme });
    await openDashboard(page);

    for (const testId of [
      'dashboard-chart-visits',
      'dashboard-chart-topics',
      'dashboard-chart-channels'
    ]) {
      await openData(page, testId);
    }

    await page.waitForTimeout(600);

    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
}

test('bar and donut charts expose values from the keyboard', async ({
  page
}) => {
  await openDashboard(page);

  for (const testId of ['dashboard-chart-topics', 'dashboard-chart-channels']) {
    const chart = page.getByTestId(testId).locator('svg[role="application"]');

    await chart.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');

    await expect(
      page
        .getByTestId(testId)
        .getByText(/(Заказы|Посетители): \d/)
        .first()
    ).toBeVisible();
  }
});
