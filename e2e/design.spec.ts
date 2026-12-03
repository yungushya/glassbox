import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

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
