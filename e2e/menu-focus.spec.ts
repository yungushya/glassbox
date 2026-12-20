import { expect, type Page, test } from '@playwright/test';

const MENU = '#site-menu';
const TABS_IN_CYCLE = 8;

test.use({ viewport: { width: 375, height: 800 } });

const burger = (page: Page) =>
  page.getByRole('button', { name: 'Меню', exact: true });

const readFocus = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement;

    return {
      isBurger: active?.getAttribute('aria-controls') === 'site-menu',
      inMenu: !!active?.closest('#site-menu'),
      outline: active ? getComputedStyle(active).outlineStyle : 'none'
    };
  });

const openByKeyboard = async (page: Page) => {
  await page.goto('/');
  await burger(page).focus();
  await page.keyboard.press('Enter');
  await expect(burger(page)).toHaveAttribute('aria-expanded', 'true');
};

test('opening the menu moves focus inside and Tab stays in the menu', async ({
  page
}) => {
  await openByKeyboard(page);

  await expect(
    page.locator(MENU).getByRole('link', { name: 'Заказы' })
  ).toBeFocused();

  for (let index = 0; index < TABS_IN_CYCLE; index += 1) {
    await page.keyboard.press('Tab');

    const focus = await readFocus(page);

    expect(focus.isBurger || focus.inMenu).toBe(true);
    expect(focus.outline).not.toBe('none');
  }

  for (let index = 0; index < TABS_IN_CYCLE; index += 1) {
    await page.keyboard.press('Shift+Tab');

    const focus = await readFocus(page);

    expect(focus.isBurger || focus.inMenu).toBe(true);
  }
});

test('Escape closes the menu, returns focus and hides its items', async ({
  page
}) => {
  await openByKeyboard(page);
  await page.keyboard.press('Escape');

  await expect(burger(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(burger(page)).toBeFocused();
  await expect(page.locator(MENU)).toHaveAttribute('inert', '');

  for (let index = 0; index < 3; index += 1) {
    await page.keyboard.press('Tab');

    expect((await readFocus(page)).inMenu).toBe(false);
  }

  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');

  expect((await readFocus(page)).inMenu).toBe(false);
});

test('closing by the burger keeps focus on it', async ({ page }) => {
  await openByKeyboard(page);
  await burger(page).focus();
  await page.keyboard.press('Enter');

  await expect(burger(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(burger(page)).toBeFocused();
  await page.keyboard.press('Tab');

  expect((await readFocus(page)).inMenu).toBe(false);
});

test('choosing a link closes the menu and Tab does not enter it', async ({
  page
}) => {
  await openByKeyboard(page);
  await expect(
    page.locator(MENU).getByRole('link', { name: 'Заказы' })
  ).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/orders$/);
  await expect(burger(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator(MENU)).toHaveAttribute('inert', '');

  await page.keyboard.press('Tab');

  expect((await readFocus(page)).inMenu).toBe(false);
});
