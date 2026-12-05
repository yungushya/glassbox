import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { NOTE_SELECTOR, SCAN_TIMEOUT_MS } from './helpers/glass';
import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';
import { MOBILE_WIDTHS, SCHEMES } from './matrix';

const HEIGHT_PX = 800;

const heroButton = (page: Page) => page.locator('#intro button');

const headerButton = (page: Page) =>
  page
    .locator('[data-site-header]')
    .getByRole('button', { name: 'Glass mode', exact: true });

for (const width of MOBILE_WIDTHS) {
  test.describe(`home hero button at ${width}px`, () => {
    test.use({
      colorScheme: 'light',
      viewport: { width, height: HEIGHT_PX }
    });

    test('is visible in the first screen and toggles the shared glass mode', async ({
      page
    }) => {
      await page.goto('/');

      const button = heroButton(page);

      await expect(button).toBeVisible();
      await expect(button).toBeInViewport({ ratio: 1 });
      await expect(button).toHaveText('Включить Glass mode');
      await expect(button).toHaveAttribute('aria-pressed', 'false');
      await expect(headerButton(page)).toHaveAttribute('aria-pressed', 'false');

      await button.click();

      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(button).toHaveText('Выключить Glass mode');
      await expect(headerButton(page)).toHaveAttribute('aria-pressed', 'true');

      await button.click();

      await expect(button).toHaveAttribute('aria-pressed', 'false');
      await expect(button).toHaveText('Включить Glass mode');
      await expect(headerButton(page)).toHaveAttribute('aria-pressed', 'false');
    });

    test('header button and hero button stay in sync', async ({ page }) => {
      await page.goto('/');
      await headerButton(page).click();

      await expect(heroButton(page)).toHaveAttribute('aria-pressed', 'true');
      await expect(heroButton(page)).toHaveText('Выключить Glass mode');
    });

    test('explanation block lists the steps and does not overflow', async ({
      page
    }) => {
      await page.goto('/');
      await revealAll(page);

      const how = page.locator('#how');

      await expect(how.locator('ol > li')).toHaveCount(3);
      await expect(
        how.getByTestId('how-glass-items').locator('li')
      ).toHaveCount(5);

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      );

      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test('english hero button toggles glass mode', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: HEIGHT_PX });
  await page.goto('/en');

  const button = heroButton(page);

  await expect(button).toBeInViewport({ ratio: 1 });
  await expect(button).toHaveText('Turn on Glass mode');

  await button.click();

  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(button).toHaveText('Turn off Glass mode');

  await button.click();

  await expect(button).toHaveText('Turn on Glass mode');
});

for (const path of ['/', '/en']) {
  for (const colorScheme of SCHEMES) {
    test(`${path} has no axe violations with glass mode on from the hero button in ${colorScheme} theme`, async ({
      page
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await revealAll(page);
      await heroButton(page).click();
      await expect(page.locator(NOTE_SELECTOR).first()).toBeVisible({
        timeout: SCAN_TIMEOUT_MS
      });
      await settleAnimations(page);

      const results = await new AxeBuilder({ page })
        .disableRules(['heading-order'])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
}
