import { expect, test } from '@playwright/test';

import { enableGlass } from './helpers/glass';
import { revealAll } from './helpers/revealAll';

const HIDDEN_ROUTES = ['/design', '/ai-workflow', '/stack'];

const ROUTES = [
  '/',
  '/design',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  '/ai-workflow',
  '/stack'
] as const;

const withPrefix = (route: string) => (route === '/' ? '/en' : `/en${route}`);

test('russian opens without a prefix and english with one', async ({
  page
}) => {
  const ru = await page.goto('/orders');

  expect(ru?.status()).toBe(200);
  await expect(page).toHaveURL(/localhost:\d+\/orders$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');

  const en = await page.goto('/en/orders');

  expect(en?.status()).toBe(200);
  await expect(page).toHaveURL(/localhost:\d+\/en\/orders$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('the default locale prefix redirects to the unprefixed address', async ({
  request
}) => {
  const response = await request.get('/ru/orders', { maxRedirects: 0 });

  expect([307, 308]).toContain(response.status());
  expect(new URL(response.headers().location ?? '', 'http://x').pathname).toBe(
    '/orders'
  );

  const root = await request.get('/ru', { maxRedirects: 0 });

  expect([307, 308]).toContain(root.status());
  expect(new URL(root.headers().location ?? '', 'http://x').pathname).toBe('/');
});

test('an unknown locale gives 404', async ({ page }) => {
  for (const path of ['/xx', '/xx/orders', '/en/xx', '/de/orders']) {
    const response = await page.goto(path);

    expect(response?.status(), path).toBe(404);
  }
});

test('language switch keeps the page and the query without a reload', async ({
  page
}) => {
  await page.goto('/orders/table?q=%D0%BA%D0%B5%D0%B4%D1%80');
  await revealAll(page);
  await page.evaluate(() => {
    (window as unknown as { __marker: string }).__marker = 'alive';
  });

  await page.getByRole('link', { name: 'Переключить на английский' }).click();

  await expect(page).toHaveURL(/\/en\/orders\/table\?q=/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(
    await page.evaluate(
      () => (window as unknown as { __marker?: string }).__marker
    )
  ).toBe('alive');

  await page.getByRole('link', { name: 'Switch to Russian' }).click();

  await expect(page).toHaveURL(/localhost:\d+\/orders\/table\?q=/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  expect(
    await page.evaluate(
      () => (window as unknown as { __marker?: string }).__marker
    )
  ).toBe('alive');
});

test('glass mode stays on after a language switch', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/orders');
  await revealAll(page);
  await enableGlass(page);

  await page.getByRole('link', { name: 'Переключить на английский' }).click();

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('[data-glass-frame]').first()).toBeAttached();
});

for (const route of ROUTES) {
  test(`${route} has canonical and hreflang in both languages`, async ({
    page
  }) => {
    for (const locale of ['ru', 'en'] as const) {
      const path = locale === 'ru' ? route : withPrefix(route);

      await page.goto(path);

      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        path === '/' ? /localhost:\d+\/?$/ : new RegExp(`${path}$`)
      );
      await expect(
        page.locator('link[rel="alternate"][hreflang="ru"]')
      ).toHaveAttribute(
        'href',
        route === '/' ? /localhost:\d+\/?$/ : new RegExp(`${route}$`)
      );
      await expect(
        page.locator('link[rel="alternate"][hreflang="en"]')
      ).toHaveAttribute('href', new RegExp(`${withPrefix(route)}$`));
    }
  });
}

test('sitemap lists every route in both languages with alternates', async ({
  request
}) => {
  const response = await request.get('/sitemap.xml');
  const xml = await response.text();

  expect(response.status()).toBe(200);

  for (const route of ROUTES.filter((item) => !HIDDEN_ROUTES.includes(item))) {
    const ru = route === '/' ? '/' : route;
    const en = withPrefix(route);

    expect(xml).toMatch(new RegExp(`<loc>[^<]*${ru}</loc>`));
    expect(xml).toMatch(new RegExp(`<loc>[^<]*${en}</loc>`));
    expect(xml).toMatch(new RegExp(`hreflang="en" href="[^"]*${en}"`));
  }

  expect(xml).not.toContain('/ru/');

  for (const route of HIDDEN_ROUTES) {
    expect(xml).not.toContain(route);
  }
});

test('robots and manifest respond', async ({ request }) => {
  const robots = await request.get('/robots.txt');

  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('sitemap.xml');

  const manifest = await request.get('/manifest.webmanifest');

  expect(manifest.status()).toBe(200);
});
