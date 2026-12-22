import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import {
  EN_PATHS,
  findCyrillicOutsideJournal,
  findIsoDatesOutsideJournal,
  toRuPath
} from './helpers/english';
import { enableGlass } from './helpers/glass';
import { revealAll } from './helpers/revealAll';
import { SCHEMES } from './matrix';

const EN_GLASS_PATHS = ['/en', '/en/orders/table'] as const;
const EN_AXE_PATHS = ['/en', '/en/orders/form', '/en/orders/table'] as const;

const openEn = async (page: Page, path: string) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  await revealAll(page);
};

for (const path of EN_PATHS) {
  test(`${path} opens in english with lang, alternates, a switch back and no cyrillic`, async ({
    page
  }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const ruPath = toRuPath(path);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`${path}$`)
    );
    await expect(
      page.locator('link[rel="alternate"][hreflang="ru"]')
    ).toHaveAttribute('href', new RegExp(`${ruPath === '/' ? '' : ruPath}$`));
    await expect(
      page.locator('link[rel="alternate"][hreflang="en"]')
    ).toHaveAttribute('href', new RegExp(`${path}$`));
    await expect(
      page.locator('link[rel="alternate"][hreflang="x-default"]')
    ).toHaveCount(1);

    const toggle = page.getByRole('link', { name: 'Switch to Russian' });

    await expect(toggle).toHaveAttribute('href', ruPath);
    await expect(toggle).toHaveAttribute('hreflang', 'ru');

    await openEn(page, path);

    expect(await findCyrillicOutsideJournal(page)).toEqual([]);
    expect(await findIsoDatesOutsideJournal(page)).toEqual([]);
  });
}

for (const path of EN_GLASS_PATHS) {
  test(`${path} has no cyrillic outside journal blocks with glass mode`, async ({
    page
  }) => {
    await openEn(page, path);
    await enableGlass(page);

    expect(await findCyrillicOutsideJournal(page)).toEqual([]);
  });
}

test('internal links on english pages keep the language', async ({ page }) => {
  for (const path of EN_PATHS) {
    await page.goto(path);

    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        links
          .filter((link) => !link.hasAttribute('hreflang'))
          .map((link) => link.getAttribute('href') ?? '')
      );

    expect(
      hrefs.filter((href) => !/^\/en([/#?]|$)/.test(href)),
      path
    ).toEqual([]);
  }
});

test('language switch keeps the page and the table query', async ({ page }) => {
  await page.goto('/orders/table?q=%D0%BA%D0%B5%D0%B4%D1%80');
  await revealAll(page);

  await page.getByRole('link', { name: 'Переключить на английский' }).click();

  await expect(page).toHaveURL(/\/en\/orders\/table\?q=/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('searchbox', { name: 'Search' })).toBeVisible();

  await page.getByRole('link', { name: 'Switch to Russian' }).click();

  await expect(page).toHaveURL(/\/orders\/table\?q=/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('navigation in english stays in english', async ({ page }) => {
  await page.goto('/en');

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Orders' })
    .click();

  await expect(page).toHaveURL(/\/en\/orders$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.getByRole('link', { name: 'Open the order' }).nth(1).click();

  await expect(page).toHaveURL(/\/en\/orders\/table$/);
});

test('language switch is reachable by keyboard with a visible focus', async ({
  page
}) => {
  await page.goto('/en');

  const toggle = page.getByRole('link', { name: 'Switch to Russian' });

  await expect(page.locator('#site-menu')).not.toHaveAttribute('inert');

  await toggle.focus();
  await expect(toggle).toBeFocused();

  const outline = await toggle.evaluate(
    (element) => getComputedStyle(element).outlineStyle
  );

  expect(outline).not.toBe('none');

  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/localhost:\d+\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('english table searches, sorts and keeps state in the address', async ({
  page
}) => {
  await openEn(page, '/en/orders/table');

  await page.getByRole('searchbox', { name: 'Search' }).fill('cedar');

  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody tr').first()).toContainText('Cedar Guild');
  await expect(page).toHaveURL(/[?&]q=cedar/);

  await page.getByRole('searchbox', { name: 'Search' }).fill('');
  await page.getByRole('button', { name: /Client/ }).click();

  const names = await page.locator('tbody tr td:nth-child(2)').allInnerTexts();

  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  await expect(page).toHaveURL(/sort=client/);
});

test('english form shows english validation messages', async ({ page }) => {
  await openEn(page, '/en/orders/form');

  await page.getByRole('button', { name: 'Send the request' }).click();

  await expect(page.getByText('Enter a name')).toBeVisible();
  await expect(page.getByText(/The form was not sent/)).toBeVisible();
  expect(await findCyrillicOutsideJournal(page)).toEqual([]);
});

test('english dashboard switches the period and formats numbers', async ({
  page
}) => {
  await openEn(page, '/en/orders/dashboard');

  await expect(page.locator('.recharts-wrapper')).toHaveCount(3);
  await page.getByRole('button', { name: '7 days' }).click();

  await expect(page.locator('[data-metric="revenue"]')).toContainText('₽');
  await expect(
    page
      .getByTestId('dashboard-chart-visits')
      .getByRole('button', { name: /data/i })
  ).toBeVisible();
  expect(await findCyrillicOutsideJournal(page)).toEqual([]);
});

for (const colorScheme of SCHEMES) {
  for (const path of EN_AXE_PATHS) {
    test(`${path} has no axe violations in ${colorScheme} theme`, async ({
      page
    }) => {
      await page.emulateMedia({ colorScheme });
      await openEn(page, path);

      const results = await new AxeBuilder({ page }).analyze();

      expect(results.violations).toEqual([]);
    });
  }
}
