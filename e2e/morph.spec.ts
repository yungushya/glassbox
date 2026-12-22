import { expect, type Locator, type Page, test } from '@playwright/test';

import { chooseTopic, openOrderForm } from './helpers/orderForm';
import { revealAll } from './helpers/revealAll';

const TABLE_PATH = '/orders/table';

const readShape = (scope: Locator) =>
  scope.locator('svg path').last().getAttribute('d');

const showEmptyTable = async (page: Page) => {
  await page.goto(TABLE_PATH);
  await revealAll(page);
  await page.getByRole('searchbox', { name: 'Поиск' }).fill('нет такого');

  const empty = page.getByTestId('order-table-empty');

  await expect(empty).toBeVisible();
  await empty.scrollIntoViewIfNeeded();

  return empty;
};

const submitForm = async (page: Page) => {
  await openOrderForm(page);
  await page.getByLabel('Имя').fill('Анна Петрова');
  await page.getByLabel('Почта').fill('anna@example.com');
  await chooseTopic(page, 'Новый сайт');
  await page
    .getByLabel('Описание')
    .fill('Нужен сайт для небольшой студии, пять страниц и форма заявки.');
  await page.getByLabel('Согласие на обработку введенных данных').check();
  await page.getByRole('button', { name: 'Отправить заявку' }).click();

  const success = page.getByTestId('order-form-success');

  await expect(success).toBeVisible();

  return success;
};

test.use({ viewport: { width: 1280, height: 900 } });

test('empty table shape keeps morphing between shapes', async ({ page }) => {
  const empty = await showEmptyTable(page);
  const first = await readShape(empty);

  expect(first).toBeTruthy();
  await expect.poll(() => readShape(empty), { timeout: 8000 }).not.toBe(first);
});

test('empty table shape stands still in Glass mode', async ({ page }) => {
  const empty = await showEmptyTable(page);

  await page
    .locator('[data-site-header]')
    .getByRole('button', { name: 'Glass mode', exact: true })
    .click();
  await expect(page.locator('html')).toHaveAttribute('data-glass', 'on');

  const frozen = await readShape(empty);

  await page.waitForTimeout(2500);
  expect(await readShape(empty)).toBe(frozen);
});

test('form success shape morphs once and then holds', async ({ page }) => {
  const success = await submitForm(page);
  const start = await readShape(success);

  await expect
    .poll(() => readShape(success), { timeout: 8000 })
    .not.toBe(start);

  let settled = await readShape(success);

  await expect
    .poll(
      async () => {
        const next = await readShape(success);
        const isSame = next === settled;

        settled = next;

        return isSame;
      },
      { timeout: 8000, intervals: [400] }
    )
    .toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('empty table and form success show a fixed final shape', async ({
    page
  }) => {
    const empty = await showEmptyTable(page);
    const still = await readShape(empty);

    expect(still).toBeTruthy();
    await page.waitForTimeout(1500);
    expect(await readShape(empty)).toBe(still);

    const success = await submitForm(page);
    const final = await readShape(success);

    await page.waitForTimeout(1500);
    expect(await readShape(success)).toBe(final);
  });
});
