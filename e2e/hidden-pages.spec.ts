import { expect, test } from '@playwright/test';

import { enableGlass } from './helpers/glass';
import { HIDDEN_PATHS, LOCALES, toLocalePath } from './matrix';

const HIDDEN_LINK_SELECTOR = HIDDEN_PATHS.map(
  (path) => `a[href$="${path}"], a[href*="${path}/"]`
).join(', ');

const PAGES = [
  '/',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard'
];

for (const locale of LOCALES) {
  test(`${locale.name}: header, menu and footer have no links to hidden pages`, async ({
    page
  }) => {
    await page.goto(toLocalePath(locale.prefix, '/'));

    await expect(page.locator('header a, footer a')).not.toHaveCount(0);
    await expect(page.locator(HIDDEN_LINK_SELECTOR)).toHaveCount(0);
  });

  test(`${locale.name}: no page links to hidden pages`, async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(toLocalePath(locale.prefix, path));

      await expect(page.locator(HIDDEN_LINK_SELECTOR)).toHaveCount(0);
    }
  });

  test(`${locale.name}: hidden pages are noindex and open by direct address`, async ({
    page
  }) => {
    for (const path of HIDDEN_PATHS) {
      const response = await page.goto(toLocalePath(locale.prefix, path));

      expect(response?.status()).toBe(200);
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /noindex/
      );
    }
  });
}

test('sitemap has no hidden pages', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  const body = await response.text();

  expect(response.status()).toBe(200);
  expect(body).toContain('<loc>');

  for (const path of HIDDEN_PATHS) {
    expect(body).not.toContain(`${path}<`);
    expect(body).not.toContain(`${path}/`);
  }
});

test('home has no data summary block', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Что видно из данных')).toHaveCount(0);
  await expect(page.locator('[data-xray-id="landing-proof"]')).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Открыть AI Workflow' })
  ).toHaveCount(0);
});

test('glass cards show no time', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/orders/table');
  await enableGlass(page);

  const text = await page.locator('article[id^="glass-note-"]').allInnerTexts();

  expect(text.length).toBeGreaterThan(0);

  for (const item of text) {
    expect(item).not.toMatch(/МСК|MSK|\bмин\b|\bmin\b/);
    expect(item).not.toMatch(/\d{1,2}:\d{2}/);
    expect(item).not.toMatch(/(^|\n)(Время|Time)(\n|$)/);
  }
});
