import { expect, type Page, test } from '@playwright/test';

import { LOCALES } from './matrix';

const HEIGHT = 800;
const EDGE_TOLERANCE_PX = 1.5;
const SQUARE_TOLERANCE_PX = 0.5;
const FOOTER_WIDTHS = [375, 1280, 1920] as const;
const SWITCH_WIDTHS = [375, 1024, 1280, 1920] as const;
const BURGER_MAX_PX = 1023;

const getSwitchMetrics = (page: Page) =>
  page.evaluate(() => {
    const link = Array.from(
      document.querySelectorAll<HTMLElement>('[data-site-header] a[hreflang]')
    ).find((item) => item.getClientRects().length > 0);
    if (!link) return null;

    const box = link.getBoundingClientRect();
    const face = link.querySelector<HTMLElement>('[data-button-face]');
    const text = face?.firstElementChild as HTMLElement | null;

    return {
      width: box.width,
      height: box.height,
      faceFits: face ? face.scrollWidth <= face.clientWidth : false,
      textFits: text
        ? text.getBoundingClientRect().width <= box.width - 8
        : false,
      lang: link.getAttribute('lang') ?? link.getAttribute('hreflang')
    };
  });

for (const width of SWITCH_WIDTHS) {
  test(`language control is ${width <= BURGER_MAX_PX ? 'a pill' : 'a circle'} with text inside at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: HEIGHT });
    await page.goto('/');

    if (width <= BURGER_MAX_PX) {
      await page.getByRole('button', { name: 'Меню', exact: true }).click();
    }

    const link = page.locator('[data-site-header] a[hreflang]:visible');

    await expect(link).toBeVisible();

    const metrics = await getSwitchMetrics(page);

    expect(metrics).not.toBeNull();
    if (width <= BURGER_MAX_PX) {
      expect(metrics?.width).toBeGreaterThan(metrics?.height ?? 0);
    } else {
      expect(
        Math.abs((metrics?.width ?? 0) - (metrics?.height ?? 1))
      ).toBeLessThanOrEqual(SQUARE_TOLERANCE_PX);
    }
    expect(metrics?.faceFits).toBe(true);
    expect(metrics?.textFits).toBe(true);
    await expect(link).toHaveAttribute('aria-label', /^EN,/);
  });
}

for (const locale of LOCALES) {
  test(`footer logo links to the ${locale.name} home and has the mark`, async ({
    page
  }) => {
    await page.goto(`${locale.prefix}/orders`);

    const logo = page.locator('footer a[aria-label]').first();

    await expect(logo).toHaveAttribute('href', locale.prefix || '/');
    await expect(logo.locator('svg')).toHaveCount(1);
    await expect(logo).toContainText('Glassbox');

    await logo.click();

    await expect
      .poll(() => new URL(page.url()).pathname)
      .toBe(locale.prefix || '/');
  });
}

for (const width of FOOTER_WIDTHS) {
  test(`footer content edges match the page container at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: HEIGHT });
    await page.goto('/orders');

    const edges = await page.evaluate(() => {
      const container = document.querySelector('main section > div');
      const logo = document.querySelector('footer a svg');
      const navText = document.querySelector('footer nav li:last-child span');
      if (!container || !logo || !navText) return null;

      return {
        containerLeft: container.getBoundingClientRect().left,
        containerRight: container.getBoundingClientRect().right,
        logoLeft: logo.getBoundingClientRect().left,
        navRight: navText.getBoundingClientRect().right,
        overflow:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      };
    });

    expect(edges).not.toBeNull();
    expect(
      Math.abs((edges?.logoLeft ?? 0) - (edges?.containerLeft ?? 99))
    ).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
    expect(
      Math.abs((edges?.navRight ?? 0) - (edges?.containerRight ?? 99))
    ).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
    expect(edges?.overflow).toBe(false);
  });
}

test('footer is present on the 404 page with the logo link', async ({
  page
}) => {
  await page.goto('/no-such-page');

  await expect(page.locator('footer a[aria-label] svg')).toHaveCount(1);
});
