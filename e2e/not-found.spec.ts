import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { LOCALES, toLocalePath } from './matrix';

const MISSING_PATHS = ['/nope', '/stack'] as const;

const TEXT = {
  ru: { title: 'Страница не найдена', home: 'На главную', orders: 'К заказам' },
  en: { title: 'Page not found', home: 'Home', orders: 'To orders' }
} as const;

for (const locale of LOCALES) {
  for (const path of MISSING_PATHS) {
    const address = toLocalePath(locale.prefix, path);
    const text = TEXT[locale.name];

    test(`${address} answers 404 with the site layout in ${locale.name}`, async ({
      page
    }) => {
      const response = await page.goto(address);

      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', locale.name);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /noindex/
      );
      await expect(page.locator('header')).toBeVisible();
      await expect(page.locator('footer')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        text.title
      );
      await expect(
        page.getByRole('main').getByRole('link', { name: text.home })
      ).toHaveAttribute('href', locale.prefix || '/');
      await expect(
        page.getByRole('main').getByRole('link', { name: text.orders })
      ).toHaveAttribute('href', `${locale.prefix}/orders`);
    });
  }

  test(`404 has no horizontal scroll and no axe violations in ${locale.name}`, async ({
    page
  }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(toLocalePath(locale.prefix, '/nope'));

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      );

      expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
    }

    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
}

test('hidden and unknown addresses look the same', async ({ page }) => {
  await page.goto('/nope');

  const unknown = await page.locator('main').innerText();

  await page.goto('/stack');

  expect(await page.locator('main').innerText()).toBe(unknown);
});

test('404 page has no console errors', async ({ page }) => {
  const errors: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/nope');
  await page.waitForTimeout(500);

  expect(errors.filter((text) => !text.includes('404'))).toEqual([]);
});
