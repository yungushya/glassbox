import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import {
  chooseTopic,
  expectBorderColor,
  FORM_PATH,
  hasNoHorizontalScroll,
  openOrderForm,
  readAccentColor,
  readFormHeight,
  sampleFormHeights
} from './helpers/orderForm';
import { settleAnimations } from './helpers/settleAnimations';
import { getToast } from './helpers/toast';
import { LOCALES, MOBILE_WIDTHS, SCHEMES } from './matrix';

const SUBMIT = 'Отправить заявку';
const TOAST_TEXT = 'Заявка отправлена';
const TOAST_AUTO_HIDE_TIMEOUT_MS = 9000;
const TOAST_PAUSE_CHECK_MS = 6500;

const fillRequired = async (page: Page) => {
  await page.getByLabel('Имя').fill('Анна Петрова');
  await page.getByLabel('Почта').fill('anna@example.com');
  await chooseTopic(page, 'Новый сайт');
  await page.getByLabel('Согласие на обработку введенных данных').check();
};

const submit = (page: Page) =>
  page.getByRole('button', { name: SUBMIT }).click();

for (const width of MOBILE_WIDTHS) {
  test.describe(`order form at ${width}px`, () => {
    test.use({ colorScheme: 'dark', viewport: { width, height: 900 } });

    test('submits without a description and says it was not provided', async ({
      page
    }) => {
      await openOrderForm(page);
      await fillRequired(page);
      await submit(page);

      const success = page.getByTestId('order-form-success');

      await expect(success).toBeVisible();
      await expect(success).toContainText('Не указано');
    });

    test('character counter follows the input and is linked to the field', async ({
      page
    }) => {
      await openOrderForm(page);

      const message = page.getByLabel('Описание');

      await expect(page.getByText('0 / 1000')).toBeVisible();

      await message.fill('Нужен сайт');

      await expect(page.getByText('10 / 1000')).toBeVisible();
      await expect(message).toHaveAccessibleDescription(/10 \/ 1000/);
      await expect(page.locator('form [aria-live]')).toHaveCount(0);
    });

    test('error messages grow over several frames and shrink back', async ({
      page
    }) => {
      await openOrderForm(page);

      const before = await readFormHeight(page);
      const sampling = sampleFormHeights(page, 700);

      await submit(page);

      const grown = await sampling;
      const after = await readFormHeight(page);
      const total = after - before;

      expect(total).toBeGreaterThan(20);

      const steps = grown.slice(1).map((h, i) => h - (grown[i] ?? h));
      const moving = steps.filter((step) => step > 0.5);

      expect(moving.length).toBeGreaterThanOrEqual(3);
      expect(Math.max(...steps)).toBeLessThan(total * 0.8);

      const shrinking = sampleFormHeights(page, 700);

      await page.getByLabel('Имя').fill('Анна Петрова');
      await page.getByLabel('Почта').fill('anna@example.com');

      const shrunk = await shrinking;
      const final = shrunk.at(-1) ?? 0;
      const drop = after - final;
      const drops = shrunk.slice(1).map((h, i) => (shrunk[i] ?? h) - h);

      expect(drop).toBeGreaterThan(5);
      expect(drops.filter((step) => step > 0.5).length).toBeGreaterThanOrEqual(
        3
      );
      expect(Math.max(...drops)).toBeLessThan(drop * 0.8);
      expect(await hasNoHorizontalScroll(page)).toBe(true);
    });

    test('error state keeps aria wiring and the message hides after the fix', async ({
      page
    }) => {
      await openOrderForm(page);
      await submit(page);

      const name = page.getByLabel('Имя');

      await expect(name).toHaveAttribute('aria-invalid', 'true');
      await expect(name).toHaveAccessibleDescription(/Укажите имя/);

      await name.fill('Анна Петрова');

      await expect(page.getByText('Укажите имя')).toBeHidden();
      await expect(name).not.toHaveAttribute('aria-invalid', 'true');
    });

    test('fields span the whole form width', async ({ page }) => {
      await openOrderForm(page);

      const form = await page.locator('form').boundingBox();
      const name = await page.getByLabel('Имя').boundingBox();
      const email = await page.getByLabel('Почта').boundingBox();
      const isPaired = (form?.width ?? 0) > 700;

      if (isPaired) {
        expect(name?.x).toBeCloseTo(form?.x ?? 0, 0);
        expect((email?.x ?? 0) + (email?.width ?? 0)).toBeCloseTo(
          (form?.x ?? 0) + (form?.width ?? 0),
          0
        );
        expect(name?.y).toBeCloseTo(email?.y ?? 0, 0);
      }

      for (const locator of [
        ...(isPaired ? [] : [page.getByLabel('Имя'), page.getByLabel('Почта')]),
        page.getByRole('combobox', { name: 'Тип задачи' }),
        page.getByLabel('Описание')
      ]) {
        const box = await locator.boundingBox();

        expect(box?.width ?? 0).toBeGreaterThan((form?.width ?? 0) - 2);
      }

      expect(await hasNoHorizontalScroll(page)).toBe(true);
    });

    test('select works with the mouse and sends the value into the form', async ({
      page
    }) => {
      await openOrderForm(page);

      const trigger = page.getByRole('combobox', { name: 'Тип задачи' });
      const list = page.getByRole('listbox');

      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(list).toBeHidden();

      const readSubmitTop = () =>
        page
          .getByRole('button', { name: SUBMIT })
          .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
      const submitTop = await readSubmitTop();

      await trigger.click();

      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(list).toBeVisible();
      expect(await readSubmitTop()).toBe(submitTop);

      const box = await list.boundingBox();

      expect((box?.x ?? -1) >= 0).toBe(true);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
      expect(await hasNoHorizontalScroll(page)).toBe(true);

      await page.getByRole('heading', { level: 1 }).click();

      await expect(trigger).toHaveAttribute('aria-expanded', 'false');

      await trigger.click();
      await page.getByRole('option', { name: 'Веб-приложение' }).click();

      await expect(trigger).toHaveText(/Веб-приложение/);
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');

      await page.getByLabel('Имя').fill('Анна Петрова');
      await page.getByLabel('Почта').fill('anna@example.com');
      await page.getByLabel('Согласие на обработку введенных данных').check();
      await submit(page);

      await expect(page.getByTestId('order-form-success')).toContainText(
        'Веб-приложение'
      );
    });

    test('select works with the keyboard and returns focus on Escape', async ({
      page
    }) => {
      await openOrderForm(page);

      const trigger = page.getByRole('combobox', { name: 'Тип задачи' });

      await trigger.focus();
      await page.keyboard.press('ArrowDown');

      await expect(trigger).toHaveAttribute('aria-expanded', 'true');

      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');

      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toHaveText(/Веб-приложение/);
      await expect(trigger).toBeFocused();

      await page.keyboard.press('Space');
      await page.keyboard.press('End');
      await page.keyboard.press('Escape');

      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveText(/Веб-приложение/);

      await page.keyboard.press('ArrowDown');
      await trigger.dispatchEvent('keydown', { key: 'д' });
      await page.keyboard.press('Enter');

      await expect(trigger).toHaveText(/Другое/);
    });

    test('field border keeps its color on hover and focus and turns red on error', async ({
      page
    }) => {
      await openOrderForm(page);

      const accent = await readAccentColor(page.getByLabel('Имя'));
      const fields = [
        page.getByLabel('Имя'),
        page.getByLabel('Описание'),
        page.getByRole('combobox', { name: 'Тип задачи' })
      ];

      for (const field of fields) {
        const idle = await field.evaluate(
          (el) => getComputedStyle(el).borderTopColor
        );

        expect(idle).not.toBe(accent);

        await page.mouse.move(0, 0);
        await field.hover();
        await expectBorderColor(field, idle);

        await page.mouse.move(0, 0);
        await field.focus();
        await expectBorderColor(field, idle);
      }

      await page.mouse.move(0, 0);
      await submit(page);

      const name = page.getByLabel('Имя');

      await name.hover();
      await page.waitForTimeout(400);

      expect(
        await name.evaluate((el) => getComputedStyle(el).borderTopColor)
      ).not.toBe(accent);
    });

    test('clickable form controls show the pointer cursor', async ({
      page
    }) => {
      await openOrderForm(page);

      for (const locator of [
        page.getByRole('combobox', { name: 'Тип задачи' }),
        page.getByRole('button', { name: SUBMIT }),
        page.getByText('Согласие на обработку введенных данных')
      ]) {
        expect(
          await locator.evaluate((el) => getComputedStyle(el).cursor)
        ).toBe('pointer');
      }

      await page.getByRole('combobox', { name: 'Тип задачи' }).click();

      expect(
        await page
          .getByRole('option')
          .first()
          .evaluate((el) => getComputedStyle(el).cursor)
      ).toBe('pointer');
    });

    test('toast appears at the bottom center without a close button and hides on its own', async ({
      page
    }) => {
      await openOrderForm(page);
      await fillRequired(page);
      await submit(page);

      const toast = getToast(page);

      await expect(toast).toBeVisible();
      await expect(toast).toContainText(TOAST_TEXT);
      await expect(toast.getByRole('button')).toHaveCount(0);
      await settleAnimations(page);

      const box = await toast.boundingBox();
      const header = await page.locator('header').first().boundingBox();

      expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
      expect(
        Math.abs((box?.x ?? 0) + (box?.width ?? 0) / 2 - width / 2)
      ).toBeLessThan(2);
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeGreaterThan(900 * 0.5);
      const isRail = (header?.height ?? 0) >= 900;

      if (isRail) {
        expect(box?.x ?? 0).toBeGreaterThanOrEqual(
          (header?.x ?? 0) + (header?.width ?? 0)
        );
      } else {
        expect(box?.y ?? 0).toBeGreaterThan(
          (header?.y ?? 0) + (header?.height ?? 0)
        );
      }
      expect(await hasNoHorizontalScroll(page)).toBe(true);

      await page.mouse.move(0, 0);

      await expect(toast).toBeHidden({ timeout: TOAST_AUTO_HIDE_TIMEOUT_MS });
      expect(await hasNoHorizontalScroll(page)).toBe(true);
    });

    test('toast waits while it is hovered', async ({ page }) => {
      await openOrderForm(page);
      await fillRequired(page);
      await submit(page);

      const toast = getToast(page);

      await expect(toast).toBeVisible();
      await settleAnimations(page);
      await toast.hover();
      await page.waitForTimeout(TOAST_PAUSE_CHECK_MS);

      await expect(toast).toBeVisible();

      await page.mouse.move(0, 0);

      await expect(toast).toBeHidden({ timeout: TOAST_AUTO_HIDE_TIMEOUT_MS });
    });
  });
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('toast and error messages are not animated', async ({ page }) => {
    await openOrderForm(page);
    await fillRequired(page);
    await submit(page);

    const toast = getToast(page);

    await expect(toast).toBeVisible();

    expect(
      await toast.evaluate((el) => getComputedStyle(el).transitionDuration)
    ).toBe('0s');
  });
});

test.describe('english order form', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('select, counter and toast use english texts', async ({ page }) => {
    await openOrderForm(page, `/en${FORM_PATH}`);

    await page.getByLabel('Name', { exact: true }).fill('Anna Petrova');
    await page.getByLabel('Email').fill('anna@example.com');
    await chooseTopic(page, 'New website', 'Task type');
    await page.getByLabel('Consent to processing of the entered data').check();

    await expect(page.getByText('0 / 1000')).toBeVisible();

    await page.getByRole('button', { name: 'Send the request' }).click();

    const toast = getToast(page);

    await expect(toast).toContainText('Request sent');
    await expect(
      page.getByRole('region', { name: 'Notifications' })
    ).toBeAttached();
  });
});

for (const locale of LOCALES) {
  for (const colorScheme of SCHEMES) {
    test(`form with open select and toast has no axe violations: ${locale.name}, ${colorScheme}`, async ({
      page
    }) => {
      const isEn = locale.name === 'en';

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme });
      await openOrderForm(page, `${locale.prefix}${FORM_PATH}`);

      const trigger = page.getByRole('combobox', {
        name: isEn ? 'Task type' : 'Тип задачи'
      });

      await trigger.click();

      await expect(page.getByRole('listbox')).toBeVisible();
      await settleAnimations(page);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

      await page
        .getByRole('option', { name: isEn ? 'New website' : 'Новый сайт' })
        .click();
      await page
        .getByLabel(isEn ? 'Name' : 'Имя', { exact: true })
        .fill('Anna');
      await page.getByLabel(isEn ? 'Email' : 'Почта').fill('anna@example.com');
      await page
        .getByLabel(
          isEn
            ? 'Consent to processing of the entered data'
            : 'Согласие на обработку введенных данных'
        )
        .check();
      await page
        .getByRole('button', { name: isEn ? 'Send the request' : SUBMIT })
        .click();

      await expect(getToast(page)).toBeVisible();
      await settleAnimations(page);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  }
}
