import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { settleAnimations } from './helpers/settleAnimations';

const BURGER_WIDTHS = [375, 768, 1023] as const;
const DESKTOP_WIDTHS = [1024, 1440, 1920] as const;
const RAIL_WIDTH = 84;
const HEIGHT = 800;
const MENU_ID = 'site-menu';

const burger = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

const hasHorizontalScroll = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth
  );

for (const width of BURGER_WIDTHS) {
  test(`header at ${width}px has a burger and no anchor links`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: HEIGHT });
    await page.goto('/');

    const button = burger(page, 'Меню');
    const nav = page.getByRole('navigation', { name: 'Основная навигация' });

    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveAttribute('aria-controls', MENU_ID);
    await expect(nav).toBeHidden();
    await expect(page.locator(`#${MENU_ID}`)).toHaveAttribute('inert', '');
    await expect(page.locator('[data-site-header] a[href*="#"]')).toHaveCount(
      0
    );
    expect(await hasHorizontalScroll(page)).toBe(false);

    await button.click();

    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link')).toHaveCount(2);
    await expect(nav.getByRole('link', { name: 'Главная' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Заказы' })).toBeVisible();
    await expect(
      page.locator('[data-site-header]').getByRole('link', { name: /EN/ })
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Переключить тему' })
    ).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: /Glass mode/i }).first()
    ).toBeVisible();

    await expect
      .poll(async () => {
        const box = await page.locator(`#${MENU_ID}`).boundingBox();

        return box ? Math.round(box.x + box.width) : 0;
      })
      .toBe(width);

    const box = await page.locator(`#${MENU_ID}`).boundingBox();

    expect(box?.width).toBe(width);
    expect(box?.x).toBe(0);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
}

for (const width of DESKTOP_WIDTHS) {
  test(`at ${width}px the left rail replaces the header and does not overlap content`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: HEIGHT });
    await page.goto('/');

    const nav = page.getByRole('navigation', { name: 'Основная навигация' });

    await expect(burger(page, 'Меню')).toBeHidden();
    await expect(nav.getByRole('link')).toHaveCount(1);
    await expect(nav.getByRole('link', { name: 'Заказы' })).toBeVisible();
    await expect(page.locator(`#${MENU_ID}`)).not.toHaveAttribute('inert', '');
    expect(await hasHorizontalScroll(page)).toBe(false);

    const layout = await page.evaluate(() => {
      const header = document.querySelector('[data-site-header]');
      const main = document.querySelector('main');
      const rect = header?.getBoundingClientRect();

      return {
        left: rect?.left ?? -1,
        width: rect?.width ?? 0,
        height: rect?.height ?? 0,
        position: header ? getComputedStyle(header).position : '',
        mainLeft: main?.getBoundingClientRect().left ?? 0,
        scrollY: window.scrollY
      };
    });

    expect(layout.position).toBe('fixed');
    expect(layout.left).toBe(0);
    expect(layout.width).toBe(RAIL_WIDTH);
    expect(layout.height).toBe(HEIGHT);
    expect(layout.mainLeft).toBeGreaterThanOrEqual(RAIL_WIDTH);

    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);

    const stays = await page.evaluate(() => {
      const rect = document
        .querySelector('[data-site-header]')
        ?.getBoundingClientRect();

      return { top: rect?.top ?? -1, left: rect?.left ?? -1 };
    });

    expect(stays).toEqual({ top: 0, left: 0 });
  });
}

test('burger opens, closes with Escape and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: HEIGHT });
  await page.goto('/');

  const button = burger(page, 'Меню');

  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(`#${MENU_ID}`)).not.toHaveAttribute('inert', '');

  await expect(
    page.getByRole('button', { name: 'Закрыть меню' })
  ).toBeFocused();

  await page.keyboard.press('Escape');

  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
  await expect(page.locator(`#${MENU_ID}`)).toHaveAttribute('inert', '');
});

test('close button closes the menu without layout shift', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: HEIGHT });
  await page.goto('/');

  const button = burger(page, 'Меню');
  const before = await page.evaluate(() => document.body.scrollHeight);

  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');

  const during = await page.evaluate(() => document.body.scrollHeight);

  await page.getByRole('button', { name: 'Закрыть меню' }).click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');

  expect(during).toBe(before);
});

test('menu closes after following a link', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: HEIGHT });
  await page.goto('/');

  const button = burger(page, 'Меню');

  await button.click();
  await page
    .getByRole('navigation', { name: 'Основная навигация' })
    .getByRole('link', { name: 'Заказы' })
    .click();

  await expect(page).toHaveURL(/\/orders$/);
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator(`#${MENU_ID}`)).toHaveAttribute('inert', '');
});

test('burger label is english on the english version', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: HEIGHT });
  await page.goto('/en');

  const button = burger(page, 'Menu');

  await expect(button).toHaveAttribute('aria-expanded', 'false');

  await button.click();

  await expect(
    page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Orders' })
  ).toBeVisible();
});

test('footer has no tagline', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('footer p')).toHaveCount(0);
  await expect(page.locator('footer a[aria-label]')).toContainText('Glassbox');
});

const AXE_CASES = [
  { path: '/', label: 'Меню' },
  { path: '/en', label: 'Menu' }
] as const;

for (const { path, label } of AXE_CASES) {
  for (const colorScheme of ['dark'] as const) {
    test(`open menu on ${path} has no axe violations in ${colorScheme} theme`, async ({
      page
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 375, height: HEIGHT });
      await page.goto(path);

      await burger(page, label).click();
      await expect(burger(page, label)).toHaveAttribute(
        'aria-expanded',
        'true'
      );
      await settleAnimations(page);

      const results = await new AxeBuilder({ page }).analyze();

      expect(results.violations).toEqual([]);
    });
  }
}

test('rail link is current on its page and reachable by keyboard', async ({
  page
}) => {
  await page.setViewportSize({ width: 1280, height: HEIGHT });
  await page.goto('/orders');

  const nav = page.getByRole('navigation', { name: 'Основная навигация' });

  await expect(nav.getByRole('link', { name: 'Заказы' })).toHaveAttribute(
    'aria-current',
    'page'
  );

  const header = page.locator('[data-site-header]');
  const order: string[] = [];

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');

  for (let index = 0; index < 5; index += 1) {
    const inRail = await page.evaluate(() =>
      Boolean(document.activeElement?.closest('[data-site-header]'))
    );

    order.push(inRail ? 'rail' : 'other');
    await page.keyboard.press('Tab');
  }

  expect(order.slice(0, 4)).toEqual(['rail', 'rail', 'rail', 'rail']);
  await expect(header.locator('a:visible, button:visible')).toHaveCount(4);
});

for (const width of [1024, 1107, 1108, 1920]) {
  test(`rail does not scroll horizontally and header has no overflow at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: HEIGHT });
    await page.goto('/');

    expect(await hasHorizontalScroll(page)).toBe(false);

    const overflow = await page.evaluate(() => {
      const header = document.querySelector<HTMLElement>('[data-site-header]');

      return header ? header.scrollWidth > header.clientWidth : true;
    });

    expect(overflow).toBe(false);
  });
}
