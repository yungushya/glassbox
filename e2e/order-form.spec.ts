import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const FORM_PATH = '/orders/form';
const LONG_WORD = 'а'.repeat(120);

const fillValid = async (page: Page) => {
  await page.getByLabel('Имя').fill('Анна Петрова');
  await page.getByLabel('Почта').fill('anna@example.com');
  await page.getByLabel('Тип задачи').selectOption({ label: 'Новый сайт' });
  await page
    .getByLabel('Описание')
    .fill('Нужен сайт для небольшой студии, пять страниц и форма заявки.');
  await page.getByLabel('Согласие на обработку введенных данных').check();
};

const openForm = async (page: Page) => {
  await page.goto(FORM_PATH);
  await revealAll(page);
};

test('orders page leads to the form order', async ({ page }) => {
  await page.goto('/orders');

  await page.getByRole('link', { name: 'Открыть заказ' }).first().click();

  await expect(page).toHaveURL(FORM_PATH);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('empty submit shows an error at every field and focuses the first', async ({
  page
}) => {
  await openForm(page);

  await page.getByRole('button', { name: 'Отправить заявку' }).click();

  const form = page.getByRole('form', { name: 'Заявка' });

  await expect(form.getByText('Укажите имя')).toBeVisible();
  await expect(form.getByText(/Укажите почту/)).toBeVisible();
  await expect(form.getByText('Выберите тип задачи из списка')).toBeVisible();
  await expect(form.getByText(/Опишите задачу/)).toBeVisible();
  await expect(form.getByText(/Без согласия/)).toBeVisible();
  await expect(form.getByText(/Полей с ошибками: 5/)).toBeVisible();

  await expect(page.getByLabel('Имя')).toBeFocused();
  await expect(page.getByLabel('Имя')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByTestId('order-form-success')).toHaveCount(0);
});

test('error messages are linked to their fields and clear when fixed', async ({
  page
}) => {
  await openForm(page);

  await page.getByLabel('Почта').fill('anna@');
  await page.getByLabel('Почта').blur();

  const email = page.getByLabel('Почта');

  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await expect(email).toHaveAccessibleDescription(/Почта выглядит неполной/);

  await email.fill('anna@example.com');
  await email.blur();

  await expect(email).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText(/Почта выглядит неполной/)).toHaveCount(0);
});

test('short message is explained before submit', async ({ page }) => {
  await openForm(page);

  await page.getByLabel('Описание').fill('Коротко');
  await page.getByLabel('Описание').blur();

  await expect(page.getByText(/Описание слишком короткое/)).toBeVisible();
});

test('valid form submits, shows the result and can be restarted', async ({
  page
}) => {
  await openForm(page);
  await fillValid(page);

  await page.getByRole('button', { name: 'Отправить заявку' }).click();

  const success = page.getByTestId('order-form-success');

  await expect(success).toBeVisible();
  await expect(success).toContainText('Заявка принята');
  await expect(success).toContainText('Анна Петрова');
  await expect(success).toContainText('anna@example.com');
  await expect(success).toContainText('Новый сайт');
  await expect(
    page.getByRole('heading', { name: 'Заявка принята' })
  ).toBeFocused();

  await page.getByRole('button', { name: 'Заполнить заново' }).click();

  await expect(page.getByTestId('order-form-success')).toHaveCount(0);
  await expect(page.getByLabel('Имя')).toBeFocused();
  await expect(page.getByLabel('Имя')).toHaveValue('');
  await expect(page.getByLabel('Описание')).toHaveValue('');
  await expect(
    page.getByLabel('Согласие на обработку введенных данных')
  ).not.toBeChecked();
});

test('form can be completed with the keyboard only', async ({ page }) => {
  await openForm(page);

  await page.getByLabel('Имя').focus();
  await page.keyboard.type('Анна Петрова');
  await page.keyboard.press('Tab');
  await page.keyboard.type('anna@example.com');
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Нужен сайт для небольшой студии, пять страниц.');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page.getByTestId('order-form-success')).toBeVisible();
});

test('no request leaves the browser on submit', async ({ page }) => {
  const requests: string[] = [];

  await openForm(page);
  page.on('request', (request) => {
    if (request.method() !== 'GET') requests.push(request.url());
  });

  await fillValid(page);
  await page.getByRole('button', { name: 'Отправить заявку' }).click();
  await expect(page.getByTestId('order-form-success')).toBeVisible();

  expect(requests).toEqual([]);
});

for (const width of [375, 768, 1100, 1440, 1920]) {
  test(`form page has no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openForm(page);

    const measure = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      );

    expect(await measure()).toBe(true);

    await page.getByRole('button', { name: 'Отправить заявку' }).click();
    await expect(page.getByText(/Полей с ошибками/)).toBeVisible();
    expect(await measure()).toBe(true);

    await fillValid(page);
    await page.getByLabel('Описание').fill(LONG_WORD.repeat(3));
    await page.getByRole('button', { name: 'Отправить заявку' }).click();
    await expect(page.getByTestId('order-form-success')).toBeVisible();
    expect(await measure()).toBe(true);
  });

  test(`orders page has no horizontal scroll at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/orders');
    await revealAll(page);

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`orders pages have no axe violations in ${colorScheme} theme`, async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme });

    await page.goto('/orders');
    await revealAll(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await openForm(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.getByRole('button', { name: 'Отправить заявку' }).click();
    await expect(page.getByText(/Полей с ошибками/)).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await fillValid(page);
    await page.getByRole('button', { name: 'Отправить заявку' }).click();
    await expect(page.getByTestId('order-form-success')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
