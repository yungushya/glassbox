import { expect, type Page, test } from '@playwright/test';

import {
  enableGlass,
  findEntryPath,
  openPage,
  WORKFLOW_PATH
} from './helpers/glass';

const MIN_PADDING_PX = 6;
const PATHS = [
  '/',
  '/design',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  WORKFLOW_PATH,
  '/stack'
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
      .filter((element) => {
        const style = getComputedStyle(element);
        const hasText = (element.textContent ?? '').trim().length > 0;
        const isFramed = parseFloat(style.borderTopWidth) > 0;

        return (
          hasText &&
          isFramed &&
          isVisible(element) &&
          element.getBoundingClientRect().height >= 40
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

test('buttons have horizontal padding on a journal entry and narrow glass', async ({
  page
}) => {
  test.setTimeout(60_000);

  const entryPath = await findEntryPath(page);

  await openPage(page, entryPath);
  expect(await findTightButtons(page)).toEqual([]);

  await openPage(page, WORKFLOW_PATH, 375);
  await enableGlass(page);
  expect(await findTightButtons(page)).toEqual([]);
});
