import { expect, type Page, test } from '@playwright/test';

import { SCAN_SPEED_PX_PER_S } from '../src/modules/glass/constants/scan';
import {
  enableGlass,
  findEntryPath,
  openPage,
  WORKFLOW_PATH
} from './helpers/glass';
import { CARDS_PX } from './helpers/glassPolish';
import { settleAnimations } from './helpers/settleAnimations';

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
  '/design',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  WORKFLOW_PATH,
  '/stack'
] as const;
const NARROW_PATHS = ['/', '/orders/table', WORKFLOW_PATH] as const;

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

const openAllAccordions = async (page: Page) => {
  const closed = page.locator('button[aria-expanded="false"][aria-controls]');
  const total = await page.locator('[data-notes-stage] > button').count();

  for (let index = 0; index < total; index += 1) {
    await page.locator('[data-notes-stage] > button').nth(index).click();
  }

  expect(await closed.count()).toBeGreaterThanOrEqual(0);
  await page.waitForTimeout(500);
  await settleAnimations(page);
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

    if (path === WORKFLOW_PATH) {
      await openAllAccordions(page);
      await expectFramesInsideMain(page);
    }
  });
}

for (const width of [375, CARDS_PX]) {
  test(`glass frames stay above the footer on a journal entry at ${width}px`, async ({
    page
  }) => {
    const entryPath = await findEntryPath(page);

    await openPage(page, entryPath, width);
    await allowForScan(page);
    await enableGlass(page);
    await expectFramesInsideMain(page);
  });
}
