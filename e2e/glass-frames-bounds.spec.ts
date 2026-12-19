import { expect, type Page, test } from '@playwright/test';

import { SCAN_SPEED_PX_PER_S } from '../src/modules/glass/constants/scan';
import { enableGlass, openPage } from './helpers/glass';
import { CARDS_PX } from './helpers/glassPolish';

const TOLERANCE_PX = 1;
const BASE_TIMEOUT_MS = 30_000;

const allowForScan = async (page: Page) => {
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight
  );

  test.setTimeout(
    BASE_TIMEOUT_MS + Math.ceil(height / SCAN_SPEED_PX_PER_S) * 1000
  );
};
const STATIC_PATHS = [
  '/',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard'
] as const;
const NARROW_PATHS = ['/', '/orders/table'] as const;

const expectFramesInsideMain = async (page: Page) => {
  const overflow = await page.evaluate((tolerance) => {
    const footer = document.querySelector('footer');
    const main = document.querySelector('main');

    if (!footer || !main) return ['no-landmarks'];

    const limit = footer.getBoundingClientRect().top + window.scrollY;
    const mainBottom = main.getBoundingClientRect().bottom + window.scrollY;

    return Array.from(document.querySelectorAll('[data-glass-frame]'))
      .filter((frame) => {
        const bottom = frame.getBoundingClientRect().bottom + window.scrollY;

        return bottom > limit + tolerance || bottom > mainBottom + tolerance;
      })
      .map((frame) => frame.getAttribute('data-glass-frame') ?? '');
  }, TOLERANCE_PX);

  expect(overflow).toEqual([]);
};

for (const { path, width } of [
  ...STATIC_PATHS.map((path) => ({ path, width: CARDS_PX })),
  ...NARROW_PATHS.map((path) => ({ path, width: 375 }))
]) {
  test(`glass frames stay above the footer on ${path} at ${width}px`, async ({
    page
  }) => {
    await openPage(page, path, width);
    await allowForScan(page);
    await enableGlass(page);
    await expectFramesInsideMain(page);
  });
}
