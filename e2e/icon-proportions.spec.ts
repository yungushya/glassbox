import { expect, type Page, test } from '@playwright/test';

import { SCAN_TIMEOUT_MS } from './helpers/glass';
import { revealAll } from './helpers/revealAll';

const WIDTHS = [320, 375, 768] as const;
const TOLERANCE_PX = 0.5;

const readSquares = (page: Page) =>
  page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        '[data-icon-button], [data-site-header] a[hreflang]:not([data-language-pills] a)'
      )
    )
      .filter((element) => element.getClientRects().length > 0)
      .map((element) => {
        const rect = element.getBoundingClientRect();

        return {
          name: element.getAttribute('aria-label') ?? element.tagName,
          width: rect.width,
          height: rect.height
        };
      })
  );

const expectSquares = async (page: Page, minCount: number) => {
  const squares = await readSquares(page);

  expect(squares.length).toBeGreaterThanOrEqual(minCount);

  for (const square of squares)
    expect(
      Math.abs(square.width - square.height),
      `${square.name}: ${square.width} x ${square.height}`
    ).toBeLessThanOrEqual(TOLERANCE_PX);
};

for (const width of WIDTHS) {
  test(`icon buttons stay square at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);

    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await revealAll(page);

    await expectSquares(page, 2);

    await page.getByRole('button', { name: 'Меню', exact: true }).click();
    await expect(page.locator('#site-menu')).not.toHaveAttribute('inert', '');
    await expectSquares(page, 3);
    await page.getByRole('button', { name: 'Закрыть меню' }).click();
    await expect(page.locator('#site-menu')).toHaveAttribute('inert', '');

    await page
      .getByRole('button', { name: 'Glass mode', exact: true })
      .first()
      .click();

    const dots = page.getByRole('button', { name: /Как сделано/ });

    await expect(dots.first()).toBeVisible({ timeout: SCAN_TIMEOUT_MS });
    await dots.first().click();
    await expect(page.getByRole('dialog')).toBeVisible();

    const close = page.getByRole('dialog').getByRole('button', {
      name: 'Закрыть'
    });

    await expect(close).toBeVisible();
    await expectSquares(page, 3);

    const box = await close.boundingBox();

    expect(
      Math.abs((box?.width ?? 0) - (box?.height ?? 1))
    ).toBeLessThanOrEqual(TOLERANCE_PX);
  });
}
