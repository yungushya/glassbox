import { expect, type Page, test } from '@playwright/test';

import { enableGlass, openPage } from './helpers/glass';

const MIN_PADDING_PX = 6;
const PATHS = [
  '/',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard'
] as const;

const findTightButtons = (page: Page) =>
  page.evaluate((min) => {
    const isVisible = (element: Element) => {
      const rect = element.getBoundingClientRect();

      return rect.width > 0 && rect.height > 0;
    };

    return Array.from(
      document.querySelectorAll('button, a[href], [role="button"]')
    )
      .map(
        (element) =>
          element.querySelector(':scope > [data-button-face]') ?? element
      )
      .filter((element) => {
        const style = getComputedStyle(element);
        const hasText = (element.textContent ?? '').trim().length > 0;
        const isFramed = parseFloat(style.borderTopWidth) > 0;

        const box = element.getBoundingClientRect();
        const isRound = Math.abs(box.width - box.height) <= 1;

        return (
          hasText &&
          isFramed &&
          !isRound &&
          isVisible(element) &&
          box.height >= 40
        );
      })
      .filter((element) => {
        const style = getComputedStyle(element);

        return (
          parseFloat(style.paddingLeft) < min ||
          parseFloat(style.paddingRight) < min
        );
      })
      .map((element) => (element.textContent ?? '').trim().slice(0, 40));
  }, MIN_PADDING_PX);

for (const path of PATHS) {
  test(`buttons have horizontal padding on ${path}`, async ({ page }) => {
    await openPage(page, path);
    expect(await findTightButtons(page)).toEqual([]);

    await enableGlass(page);
    expect(await findTightButtons(page)).toEqual([]);
  });
}
