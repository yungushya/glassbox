import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';
import { chooseOption } from './helpers/select';
import { BEHAVIOR_WIDTHS } from './matrix';

const TABLE_PATH = '/orders/table';

const openTable = async (page: Page, query = '') => {
  await page.goto(`${TABLE_PATH}${query}`);
  await revealAll(page);
};

const searchBox = (page: Page) =>
  page.getByRole('searchbox', { name: 'Поиск' });

const bodyRows = (page: Page) => page.locator('tbody tr');

const columnTexts = async (page: Page, index: number) =>
  page.locator(`tbody tr td:nth-child(${index})`).allInnerTexts();

const readNumbers = async (page: Page) =>
  (await columnTexts(page, 1)).map((text) => Number(text.replace(/\D/g, '')));

const readBudgets = async (page: Page) =>
  (await columnTexts(page, 6)).map((text) => Number(text.replace(/\D/g, '')));

test('orders page leads to the table order', async ({ page }) => {
  await page.goto('/orders');

  await page.getByRole('link', { name: 'Открыть заказ' }).nth(1).click();

  await expect(page).toHaveURL(TABLE_PATH);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('table shows a page of rows with named columns', async ({ page }) => {
  await openTable(page);

  await expect(bodyRows(page)).toHaveCount(10);
  await expect(
    page.getByRole('columnheader', { name: 'Заказчик' })
  ).toBeVisible();
  await expect(
    page.getByRole('columnheader', { name: 'Бюджет' })
  ).toBeVisible();
  await expect(page.getByRole('table')).toHaveAccessibleName(
    /номер, заказчик, тип, статус, срок и бюджет/
  );
});

test('search narrows rows and is written to the address bar', async ({
  page
}) => {
  await openTable(page);

  await searchBox(page).fill('кедр');

  await expect(bodyRows(page)).toHaveCount(1);
  await expect(bodyRows(page).first()).toContainText('Кедр');
  await expect(page).toHaveURL(/[?&]q=/);

  await searchBox(page).fill('');
  await expect(bodyRows(page)).toHaveCount(10);
  await expect(page).not.toHaveURL(/[?&]q=/);
});

test('status filter keeps only matching rows', async ({ page }) => {
  await openTable(page);

  await chooseOption(page, 'Статус', 'Готова');

  await expect(page).toHaveURL(/status=done/);

  await expect
    .poll(async () => {
      const statuses = await columnTexts(page, 4);

      return (
        statuses.length > 0 && statuses.every((text) => text.includes('Готова'))
      );
    })
    .toBe(true);
});

test('type filter combines with the status filter', async ({ page }) => {
  await openTable(page);

  await chooseOption(page, 'Тип задачи', 'Новый сайт');

  await expect
    .poll(async () => {
      const types = await columnTexts(page, 3);

      return types.length > 0 && types.every((text) => text === 'Новый сайт');
    })
    .toBe(true);

  await chooseOption(page, 'Статус', 'Новая');
  await expect(page).toHaveURL(/topic=site/);
  await expect(page).toHaveURL(/status=new/);
});

test('sorting by budget toggles direction and sets aria-sort', async ({
  page
}) => {
  await openTable(page);

  const header = page.getByRole('columnheader', { name: 'Бюджет' });

  await header.getByRole('button').click();
  await expect(header).toHaveAttribute('aria-sort', 'ascending');

  const asc = await readBudgets(page);

  expect(asc).toEqual([...asc].sort((a, b) => a - b));

  await header.getByRole('button').click();
  await expect(header).toHaveAttribute('aria-sort', 'descending');

  const desc = await readBudgets(page);

  expect(desc).toEqual([...desc].sort((a, b) => b - a));
  await expect(page).toHaveURL(/sort=budget/);
  await expect(page).toHaveURL(/dir=desc/);
  await expect(
    page.getByRole('columnheader', { name: 'Заказчик' })
  ).toHaveAttribute('aria-sort', 'none');
});

test('sorting works from the keyboard', async ({ page }) => {
  await openTable(page);

  const header = page.getByRole('columnheader', { name: 'Заказчик' });

  await header.getByRole('button').focus();
  await expect(header.getByRole('button')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(header).toHaveAttribute('aria-sort', 'ascending');

  await page.keyboard.press('Space');
  await expect(header).toHaveAttribute('aria-sort', 'descending');
});

test('pager moves between pages and disables at the edges', async ({
  page
}) => {
  await openTable(page);

  const prev = page.getByRole('button', { name: 'Назад' });
  const next = page.getByRole('button', { name: 'Вперед' });

  await expect(prev).toBeDisabled();

  const first = await readNumbers(page);

  await next.click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText(/Страница 2 из/)).toBeVisible();

  const second = await readNumbers(page);

  expect(second).not.toEqual(first);
  await expect(prev).toBeEnabled();

  await prev.click();
  await expect(page).not.toHaveURL(/page=/);
});

test('empty result explains itself and reset brings rows back', async ({
  page
}) => {
  await openTable(page);

  await searchBox(page).fill('такого заказчика нет');

  const empty = page.getByTestId('order-table-empty');

  await expect(empty).toBeVisible();
  await expect(empty).toContainText('Ничего не найдено');
  await expect(page.getByRole('table')).toHaveCount(0);

  await empty.getByRole('button', { name: 'Сбросить фильтры' }).click();

  await expect(page.getByTestId('order-table-empty')).toHaveCount(0);
  await expect(bodyRows(page)).toHaveCount(10);
  await expect(searchBox(page)).toHaveValue('');
  await expect(page).not.toHaveURL(/[?&]q=/);
});

test('reset button is inert until filters apply and mouse reset leaves search unfocused', async ({
  page
}) => {
  await openTable(page);

  const reset = page
    .getByTestId('order-table')
    .locator('button[aria-label="Сбросить фильтры"]');
  const row = page.getByTestId('order-table-results').locator('..');

  await expect(reset).toHaveJSProperty('inert', true);
  await expect(reset).toHaveCSS('opacity', '0');

  const gapOf = () =>
    row.evaluate((node) => {
      const next = node.nextElementSibling?.getBoundingClientRect();
      const own = node.getBoundingClientRect();

      return [own.height, (next?.top ?? 0) - own.top];
    });
  const gapBefore = await gapOf();

  await chooseOption(page, 'Статус', 'Готова');
  await expect(reset).toHaveJSProperty('inert', false);
  await expect(reset).toHaveCSS('opacity', '1');
  expect(await gapOf()).toEqual(gapBefore);

  await reset.click();
  await expect(page.getByRole('combobox', { name: 'Статус' })).toHaveText(
    'Все'
  );
  await expect(reset).toHaveJSProperty('inert', true);
  await expect(page.getByRole('searchbox')).not.toBeFocused();
  await expect(page.locator('input:focus')).toHaveCount(0);
});

test('state in the address bar restores the table and survives reload', async ({
  page
}) => {
  await openTable(page, '?status=done&sort=budget&dir=desc&page=1');

  await expect(page.getByRole('combobox', { name: 'Статус' })).toHaveText(
    'Готова'
  );
  await expect(
    page.getByRole('columnheader', { name: 'Бюджет' })
  ).toHaveAttribute('aria-sort', 'descending');

  const budgets = await readBudgets(page);

  expect(budgets).toEqual([...budgets].sort((a, b) => b - a));

  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Статус' })).toHaveText(
    'Готова'
  );
});

test('broken address parameters fall back to defaults', async ({ page }) => {
  await openTable(page, '?status=zzz&sort=nope&dir=up&page=9999');

  await expect(bodyRows(page).first()).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Статус' })).toHaveText(
    'Все'
  );
});

test('the table can be reached and used with the keyboard only', async ({
  page
}) => {
  await openTable(page);

  await searchBox(page).focus();
  await page.keyboard.type('студия');
  await expect(page).toHaveURL(/q=/);

  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Статус', { exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Тип задачи')).toBeFocused();
});

test('no request leaves the browser while using the table', async ({
  page
}) => {
  const requests: string[] = [];

  await openTable(page);
  page.on('request', (request) => {
    if (request.method() !== 'GET' || /\/api\//.test(request.url())) {
      requests.push(request.url());
    }
  });

  await searchBox(page).fill('маяк');
  await chooseOption(page, 'Статус', 'Новая');
  await searchBox(page).fill('');

  expect(requests).toEqual([]);
});

for (const width of BEHAVIOR_WIDTHS) {
  test(`table page has no horizontal scroll at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openTable(page);

    const measure = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      );

    expect(await measure()).toBe(true);

    await searchBox(page).fill('нет такого');
    await expect(page.getByTestId('order-table-empty')).toBeVisible();
    expect(await measure()).toBe(true);

    await searchBox(page).fill('');
    await expect(bodyRows(page)).toHaveCount(10);

    await expect(
      page.getByRole('columnheader', { name: 'Номер' })
    ).toBeVisible();
    expect(await measure()).toBe(true);
  });
}

test('on a narrow screen the table scrolls inside its own frame', async ({
  page
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await openTable(page);

  const region = page.getByRole('region', { name: /прокручивается/ });
  const overflows = await region.evaluate(
    (element) => element.scrollWidth > element.clientWidth
  );

  expect(overflows).toBe(true);

  await region.focus();
  await expect(region).toBeFocused();
});

for (const colorScheme of ['dark'] as const) {
  test(`table page has no axe violations in ${colorScheme} theme`, async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme });
    await openTable(page);

    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await chooseOption(page, 'Статус', 'Готова');
    await page
      .getByRole('columnheader', { name: 'Бюджет' })
      .getByRole('button')
      .click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await searchBox(page).fill('такого заказчика нет');
    await expect(page.getByTestId('order-table-empty')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('sort icon stands to the right of the title in every sortable header', async ({
  page
}) => {
  await openTable(page);

  const buttons = page.locator('thead th button');
  const count = await buttons.count();

  expect(count).toBeGreaterThan(1);

  for (let index = 0; index < count; index += 1) {
    const geometry = await buttons.nth(index).evaluate((button) => {
      const label = document.createRange();
      const icon = button.querySelector('svg');

      label.selectNodeContents(button.firstChild ?? button);

      return {
        labelRight: label.getBoundingClientRect().right,
        iconLeft: icon?.getBoundingClientRect().left ?? null
      };
    });

    expect(geometry.iconLeft).not.toBeNull();
    expect(geometry.iconLeft ?? 0).toBeGreaterThanOrEqual(
      geometry.labelRight - 1
    );
  }
});

const SORT_COLUMNS = [
  { name: 'Номер', index: 0 },
  { name: 'Заказчик', index: 1 },
  { name: 'Тип', index: 2 },
  { name: 'Статус', index: 3 },
  { name: 'Срок', index: 4 },
  { name: 'Бюджет', index: 5 }
] as const;

test('every column sorts asc then desc with a matching icon', async ({
  page
}) => {
  await openTable(page);

  const collator = new Intl.Collator('ru');

  for (const column of SORT_COLUMNS) {
    const header = page.locator('thead th').nth(column.index);
    const button = header.getByRole('button');

    for (const direction of ['asc', 'desc'] as const) {
      await expect(button).toHaveAccessibleName(
        new RegExp(direction === 'asc' ? 'по возрастанию' : 'по убыванию')
      );
      await button.click();
      await expect(header).toHaveAttribute(
        'aria-sort',
        direction === 'asc' ? 'ascending' : 'descending'
      );
      await expect(button.locator('svg')).toHaveClass(
        direction === 'asc' ? /arrow-up/ : /arrow-down/
      );

      const cells = await page
        .locator(`tbody tr td:nth-child(${column.index + 1})`)
        .allInnerTexts();

      if (column.name === 'Заказчик' || column.name === 'Тип') {
        const sorted = [...cells].sort(collator.compare);

        expect(cells).toEqual(
          direction === 'asc' ? sorted : [...sorted].reverse()
        );
      }

      if (column.name === 'Номер') {
        const ids = cells.map((cell) => Number(cell.replace(/\D/g, '')));
        const sorted = [...ids].sort((a, b) => a - b);

        expect(ids).toEqual(
          direction === 'asc' ? sorted : [...sorted].reverse()
        );
      }
    }

    for (const other of SORT_COLUMNS) {
      if (other.index === column.index) continue;

      await expect(
        page.locator('thead th').nth(other.index).locator('svg')
      ).toHaveClass(/chevrons-up-down/);
    }
  }
});

test('only the sorted column is highlighted and starts from id desc', async ({
  page
}) => {
  await openTable(page);

  const buttons = page.locator('thead th button');

  await expect(buttons.nth(0)).toHaveClass(/text-accent-fill/);
  await expect(buttons.nth(0).locator('svg')).toHaveClass(/arrow-down/);

  await buttons.nth(2).click();
  await expect(buttons.nth(0)).not.toHaveClass(/text-accent-fill/);
  await expect(buttons.nth(2)).toHaveClass(/text-accent-fill/);
});

test('row turns lime on hover and keeps ink text', async ({ page }) => {
  await openTable(page);

  const row = page.locator('tbody tr').nth(1);

  await row.hover();
  await expect(row).toHaveCSS('background-color', 'rgb(214, 255, 58)');
  await expect(row).toHaveCSS('color', 'rgb(10, 12, 36)');
});

test('pager sits at the left edge with a 20px gap and no magnet', async ({
  page
}) => {
  await openTable(page);

  const nav = page.getByRole('navigation', { name: 'Страницы' });
  const box = await nav.boundingBox();
  const items = await nav.evaluate((node) =>
    [...node.children].map((child) => child.getBoundingClientRect())
  );
  const grid = await page
    .locator('[role=region][aria-label^="Таблица заявок"]')
    .boundingBox();

  expect(box?.x).toBeCloseTo(grid?.x ?? -1, 0);
  expect(items[0]?.left).toBeCloseTo(grid?.x ?? -1, 0);
  expect((items[1]?.left ?? 0) - (items[0]?.right ?? 0)).toBeCloseTo(20, 0);
  expect((items[2]?.left ?? 0) - (items[1]?.right ?? 0)).toBeCloseTo(20, 0);
  await expect(nav.locator('[data-magnet]')).toHaveCount(0);
});

for (const width of [320, 360, 375, 1440]) {
  test(`pager stays on one row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openTable(page);

    const tops = await page
      .getByRole('navigation', { name: 'Страницы' })
      .evaluate((node) =>
        [...node.children].map((child) => {
          const box = child.getBoundingClientRect();

          return Math.round(box.top + box.height / 2);
        })
      );

    expect(new Set(tops).size).toBe(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      )
    ).toBe(false);
  });
}

test('results pill is as tall as the reset button', async ({ page }) => {
  await openTable(page);
  await page.getByRole('searchbox').fill('zzz');

  const reset = page
    .getByTestId('order-table')
    .locator('button[aria-label="Сбросить фильтры"]');
  const pill = page.getByTestId('order-table-results');

  await expect(reset).toHaveJSProperty('inert', false);

  const [pillBox, resetBox] = await Promise.all([
    pill.boundingBox(),
    reset.boundingBox()
  ]);

  expect(pillBox?.height).toBe(44);
  expect(resetBox?.height).toBe(44);
});

test('keyboard reset moves focus to the results line without a ring', async ({
  page
}) => {
  await openTable(page);
  await page.getByRole('searchbox').fill('zzz');

  const reset = page
    .getByTestId('order-table')
    .locator('button[aria-label="Сбросить фильтры"]');
  const results = page.getByTestId('order-table-results');

  await expect(reset).toHaveJSProperty('inert', false);
  await reset.focus();
  await page.keyboard.press('Enter');

  await expect(results).toBeFocused();
  await expect(results).toHaveAttribute('tabindex', '-1');
  await expect(results).toHaveCSS('outline-style', 'none');
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(
    page.getByRole('status').filter({ hasText: 'Фильтры сброшены' })
  ).toHaveCount(1);
});

test('pager uses icon buttons with names and titles', async ({ page }) => {
  await openTable(page);

  const next = page.getByRole('button', { name: 'Вперед' });

  await expect(next).toHaveAttribute('title', 'Вперед');
  expect(await next.boundingBox()).toMatchObject({ width: 44, height: 44 });
  await expect(next).toHaveText('');
});
