import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import {
  chooseTopic,
  FORM_PATH,
  hasNoHorizontalScroll,
  openOrderForm
} from './helpers/orderForm';
import { revealAll } from './helpers/revealAll';
import { chooseOption } from './helpers/select';
import { settleAnimations } from './helpers/settleAnimations';
import { getToast } from './helpers/toast';
import { LOCALES, MOBILE_WIDTHS, SCHEMES } from './matrix';

const TABLE_PATH = '/orders/table';
const LIMIT = 1000;
const NEAR_LIMIT = 950;
const SHORT_VIEWPORT_HEIGHT = 520;

const openTable = async (page: Page, prefix = '') => {
  await page.goto(`${prefix}${TABLE_PATH}`);
  await revealAll(page);
};

const readCounterColor = (page: Page, text: string) =>
  page.getByText(text, { exact: true }).evaluate((el) => {
    return getComputedStyle(el).color;
  });

for (const width of MOBILE_WIDTHS) {
  test.describe(`form textarea and select at ${width}px`, () => {
    test.use({ colorScheme: 'light', viewport: { width, height: 900 } });

    test('textarea does not accept or paste more than the limit and the counter reacts', async ({
      page
    }) => {
      await openOrderForm(page);

      const area = page.getByLabel('Описание');

      await expect(area).toHaveAttribute('maxlength', String(LIMIT));

      const calmColor = await readCounterColor(page, `0 / ${LIMIT}`);

      await area.fill('а'.repeat(NEAR_LIMIT));

      const nearColor = await readCounterColor(
        page,
        `${NEAR_LIMIT} / ${LIMIT}`
      );

      expect(nearColor).not.toBe(calmColor);

      await area.focus();
      await page.keyboard.press('End');
      await page.keyboard.insertText('б'.repeat(200));

      expect(await area.inputValue()).toHaveLength(LIMIT);

      await page.keyboard.type('вгд');

      expect(await area.inputValue()).toHaveLength(LIMIT);

      const limitColor = await readCounterColor(page, `${LIMIT} / ${LIMIT}`);

      expect(limitColor).not.toBe(nearColor);
      expect(limitColor).not.toBe(calmColor);
      await expect(page.locator('[aria-live]').getByText(/ \/ /)).toHaveCount(
        0
      );
    });

    test('table filter list is not clipped and fits the viewport', async ({
      page
    }) => {
      await openTable(page);

      const trigger = page.getByRole('combobox', { name: 'Тип задачи' });

      await trigger.click();

      const list = page.getByRole('listbox');

      await expect(list).toBeVisible();
      await settleAnimations(page);

      const box = await list.boundingBox();

      expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
      expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(900);

      const isOnTop = await list.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2
        );

        return Boolean(hit && el.contains(hit));
      });

      expect(isOnTop).toBe(true);
      expect(await hasNoHorizontalScroll(page)).toBe(true);
    });

    test('select opens upward when there is no space below', async ({
      page
    }) => {
      await page.setViewportSize({ width, height: SHORT_VIEWPORT_HEIGHT });
      await openTable(page);

      const trigger = page.getByRole('combobox', { name: 'Статус' });

      await trigger.evaluate((el) => el.scrollIntoView({ block: 'end' }));
      await expect
        .poll(() =>
          trigger.evaluate(
            (el) => window.innerHeight - el.getBoundingClientRect().bottom < 40
          )
        )
        .toBe(true);
      await trigger.click();

      const list = page.getByRole('listbox');

      await expect(list).toBeVisible();
      await settleAnimations(page);

      const triggerBox = await trigger.boundingBox();
      const box = await list.boundingBox();

      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
        (triggerBox?.y ?? 0) + 1
      );
      expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
    });

    test('select works with the keyboard in the table filter', async ({
      page
    }) => {
      await openTable(page);

      const trigger = page.getByRole('combobox', { name: 'Статус' });

      await trigger.focus();
      await page.keyboard.press('ArrowDown');

      await expect(trigger).toHaveAttribute('aria-expanded', 'true');

      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');

      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toBeFocused();
      await expect(page).toHaveURL(/status=new/);

      await page.keyboard.press('Enter');
      await page.keyboard.press('Escape');

      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toBeFocused();

      await chooseOption(page, 'Статус', 'Все');

      await expect(page).not.toHaveURL(/status=/);
    });
  });
}

test.describe('english form and table', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('limit counter and filter select use english texts', async ({
    page
  }) => {
    await openOrderForm(page, `/en${FORM_PATH}`);
    await chooseTopic(page, 'New website', 'Task type');

    const area = page.getByLabel('Description');

    await area.fill('a'.repeat(LIMIT));
    await page.keyboard.type('b');

    expect(await area.inputValue()).toHaveLength(LIMIT);

    await openTable(page, '/en');
    await chooseOption(page, 'Status', 'Done');

    await expect(page).toHaveURL(/status=done/);
  });
});

for (const locale of LOCALES) {
  for (const colorScheme of SCHEMES) {
    test(`open filter select and toast have no axe violations: ${locale.name}, ${colorScheme}`, async ({
      page
    }) => {
      const isEn = locale.name === 'en';

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme });
      await openTable(page, locale.prefix);
      await page
        .getByRole('combobox', { name: isEn ? 'Status' : 'Статус' })
        .click();

      await expect(page.getByRole('listbox')).toBeVisible();
      await settleAnimations(page);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

      await page.keyboard.press('Escape');
      await openOrderForm(page, `${locale.prefix}${FORM_PATH}`);
      await page
        .getByLabel(isEn ? 'Name' : 'Имя', { exact: true })
        .fill('Anna');
      await page.getByLabel(isEn ? 'Email' : 'Почта').fill('anna@example.com');
      await chooseTopic(
        page,
        isEn ? 'New website' : 'Новый сайт',
        isEn ? 'Task type' : 'Тип задачи'
      );
      await page
        .getByLabel(
          isEn
            ? 'Consent to processing of the entered data'
            : 'Согласие на обработку введенных данных'
        )
        .check();
      await page
        .getByRole('button', {
          name: isEn ? 'Send the request' : 'Отправить заявку'
        })
        .click();

      await expect(getToast(page)).toBeVisible();
      await settleAnimations(page);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  }
}
