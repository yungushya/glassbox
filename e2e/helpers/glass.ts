import { expect, type Page } from '@playwright/test';

import { CARDS_PX } from './glassPolish';
import { revealAll } from './revealAll';
import { settleAnimations } from './settleAnimations';

export const NOTE_SELECTOR = 'article[id^="glass-note-"]';
export const SCAN_TIMEOUT_MS = 15_000;
export const WORKFLOW_PATH = '/ai-workflow';

export const enableGlass = async (page: Page) => {
  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            document.querySelectorAll('[data-glass-frame]').length ===
            document.querySelectorAll('[data-xray-id]').length
        ),
      { timeout: SCAN_TIMEOUT_MS }
    )
    .toBe(true);
  await settleAnimations(page);
};

export const openPage = async (page: Page, path: string, width = CARDS_PX) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(path);
  await revealAll(page);
};

export const findEntryPath = async (page: Page) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const href = await page
    .locator('a[href^="/ai-workflow/entries/"]')
    .first()
    .getAttribute('href');

  expect(href).toBeTruthy();

  return href ?? '';
};
