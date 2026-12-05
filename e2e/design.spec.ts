import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

test('design page opens by direct address and is hidden from search', async ({
  page
}) => {
  const response = await page.goto('/design');

  expect(response?.status()).toBe(200);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex/
  );
});

test('design page is not linked from the navigation', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('a[href$="/design"]')).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`design page has no axe violations in ${colorScheme} theme`, async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/design');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await revealAll(page);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}
