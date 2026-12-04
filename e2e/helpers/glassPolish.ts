import { expect, type Page } from '@playwright/test';

import { DESKTOP_QUERY } from '../../src/constants/glass';

export const DESKTOP_MIN_PX = Number(/\d+/.exec(DESKTOP_QUERY)?.[0]);

export const CARDS_PX = DESKTOP_MIN_PX + 160;

export const glassToggle = (page: Page) =>
  page
    .locator('[data-site-header]')
    .getByRole('button', { name: 'Glass mode', exact: true });

export const waitScanDone = async (page: Page, timeout = 30_000) => {
  await expect(page.locator('[data-glass-layer]')).toBeAttached({ timeout });
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            !document.querySelector('[data-glass-scan-line]') &&
            document.querySelectorAll('[data-glass-frame]').length ===
              document.querySelectorAll('[data-xray-id]').length
        ),
      { timeout }
    )
    .toBe(true);
};
