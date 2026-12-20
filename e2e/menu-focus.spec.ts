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
    page.locator(MENU).getByRole('button', { name: 'Закрыть меню' })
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

test('the close button closes the menu and returns focus to the burger', async ({
  page
}) => {
  await openByKeyboard(page);
  await page.getByRole('button', { name: 'Закрыть меню' }).click();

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
    page.locator(MENU).getByRole('button', { name: 'Закрыть меню' })
  ).toBeFocused();
  await page.keyboard.press('Tab');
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

test('the menu opens as a right drawer with a scrim and locks page scroll', async ({
  page
}) => {
  await page.goto('/');
  await burger(page).click();

  const panel = page.locator(MENU);

  await expect(panel).toHaveAttribute('role', 'dialog');
  await expect(burger(page)).toHaveAttribute('aria-controls', 'site-menu');
  await expect
    .poll(async () => {
      const box = await panel.boundingBox();

      return box ? Math.round(box.x + box.width) : 0;
    })
    .toBe(375);

  const box = await panel.boundingBox();

  expect(box?.width).toBeLessThanOrEqual(360);
  expect(box?.x ?? 0).toBeGreaterThan(0);

  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.body).overflow))
    .toBe('hidden');

  const before = await page.evaluate(() => window.scrollY);

  await page.mouse.move(100, 400);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(300);

  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  expect(
    await page.evaluate(() => getComputedStyle(document.body).overflow)
  ).toBe('hidden');
  expect(
    await page.evaluate(
      () => !!document.querySelector('main')?.closest('[inert]')
    )
  ).toBe(true);
});

test('a click on the scrim closes the menu and returns focus to the burger', async ({
  page
}) => {
  await page.goto('/');
  await burger(page).click();
  await expect(burger(page)).toHaveAttribute('aria-expanded', 'true');

  await page.mouse.click(30, 400);

  await expect(burger(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(burger(page)).toBeFocused();
  expect(
    await page.evaluate(
      () => !!document.querySelector('main')?.closest('[inert]')
    )
  ).toBe(false);
});

test('the open menu closes itself when the viewport reaches the rail width', async ({
  page
}) => {
  await page.goto('/');
  await burger(page).click();
  await expect(burger(page)).toHaveAttribute('aria-expanded', 'true');

  await page.setViewportSize({ width: 1200, height: 800 });

  await expect
    .poll(() =>
      page.evaluate(() => !!document.querySelector('main')?.closest('[inert]'))
    )
    .toBe(false);
  expect(
    await page.evaluate(() => getComputedStyle(document.body).overflow)
  ).not.toBe('hidden');
});
