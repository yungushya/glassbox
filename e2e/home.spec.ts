import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`home page has no axe violations in ${colorScheme} theme`, async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await revealAll(page);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('every in-page link on the home page points to an existing section', async ({
  page
}) => {
  await page.goto('/');

  const hashes = await page
    .locator('a[href*="#"]')
    .evaluateAll((links) =>
      links.map((link) => new URL((link as HTMLAnchorElement).href).hash)
    );

  for (const hash of hashes.filter(Boolean)) {
    await expect(page.locator(hash)).toHaveCount(1);
  }
});

test('home page exposes seo basics', async ({ page, request }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(
    1
  );

  for (const path of ['/sitemap.xml', '/robots.txt', '/manifest.webmanifest']) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
  }
});

for (const path of [
  '/',
  '/design',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  '/ai-workflow',
  '/stack'
]) {
  test(`${path} has no personal links or person markup`, async ({ page }) => {
    await page.goto(path);

    const html = await page.content();

    await expect(
      page.locator(
        'a[href*="github.com"], link[href*="github.com"], meta[content*="github.com"]'
      )
    ).toHaveCount(0);
    expect(
      (
        await page
          .locator('script[type="application/ld+json"]')
          .allTextContents()
      ).join('')
    ).not.toContain('github.com');
    expect(html).not.toContain('t.me/');
    expect(html).not.toContain('"@type":"Person"');
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  });
}
