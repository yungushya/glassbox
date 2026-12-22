import { expect, type Page, test } from '@playwright/test';

import { enableGlass, expectNoteCards } from './helpers/glass';
import { revealAll } from './helpers/revealAll';

const switchLanguage = (page: Page) =>
  page.locator('header a[hreflang]:visible').click();

const readScroll = (page: Page) => page.evaluate(() => window.scrollY);

const countPendingEntrances = (page: Page) =>
  page.evaluate(
    () =>
      document.querySelectorAll('[data-reveal="pending"], [data-fx="armed"]')
        .length
  );

test('form fields, scroll position and glass mode survive a language switch', async ({
  page
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/orders/form');
  await revealAll(page);
  await page.getByLabel('Имя').fill('Анна Петрова');
  await page.getByLabel('Почта').fill('anna@example.com');
  await enableGlass(page);
  await page.evaluate(() => window.scrollTo(0, 320));

  const before = await readScroll(page);
  let loads = 0;

  page.on('load', () => {
    loads += 1;
  });

  await switchLanguage(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await expect(page.getByLabel('Name')).toHaveValue('Анна Петрова');
  await expect(page.getByLabel('Email')).toHaveValue('anna@example.com');
  await expect(page.locator('html')).toHaveAttribute('data-glass', 'on');
  await expectNoteCards(page);

  expect(Math.abs((await readScroll(page)) - before)).toBeLessThanOrEqual(2);
  expect(await countPendingEntrances(page)).toBe(0);
  expect(loads).toBe(0);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe('{}');
  expect(page.url()).not.toContain('Анна');
});

test('dashboard period and scroll position survive a language switch', async ({
  page
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/orders/dashboard');
  await revealAll(page);
  await page.getByText('90 дней', { exact: true }).first().click();
  await expect(page.getByRole('status').first()).toContainText('90');
  await page.evaluate(() => window.scrollTo(0, 400));

  const before = await readScroll(page);

  await switchLanguage(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await expect(page.getByRole('status').first()).toContainText('90 days');
  expect(Math.abs((await readScroll(page)) - before)).toBeLessThanOrEqual(2);
});

test('table search stays after a language switch', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/orders/table?q=a');
  await revealAll(page);

  await switchLanguage(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  expect(new URL(page.url()).search).toBe('?q=a');
  await expect(page.getByRole('searchbox')).toHaveValue('a');
});

test('an open mobile menu stays open after a language switch', async ({
  page
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/orders');

  const burger = page.getByRole('button', { name: 'Меню', exact: true });

  await burger.click();
  await expect(burger).toHaveAttribute('aria-expanded', 'true');

  await page
    .locator('[data-language-pills]')
    .getByRole('link', { name: /EN/ })
    .click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await expect(
    page.getByRole('button', { name: 'Menu', exact: true })
  ).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#site-menu')).not.toHaveAttribute('inert', '');
  await expect(
    page.locator('#site-menu').getByRole('link', { name: 'Home', exact: true })
  ).toBeVisible();
});
