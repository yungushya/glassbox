import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';

const SCAN_TIMEOUT_MS = 15_000;
const PATHS = [
  '/',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  '/ai-workflow',
  '/stack',
  '/design'
];
const LOCALE_PREFIXES = ['', '/en'] as const;
const WIDTHS = [375, 480, 540, 768, 1100, 1440, 1920];

const enableGlass = async (page: Page) => {
  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();
  await expect(
    page.getByRole('button', { name: 'Glass mode', exact: true }).first()
  ).toHaveAttribute('aria-pressed', 'true');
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

const readOverflow = (page: Page) =>
  page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    client: document.documentElement.clientWidth
  }));

const toLocalePath = (prefix: string, path: string) =>
  path === '/' ? prefix || '/' : `${prefix}${path}`;

for (const prefix of LOCALE_PREFIXES) {
  for (const glass of [false, true]) {
    for (const route of PATHS) {
      const path = toLocalePath(prefix, route);

      for (const width of WIDTHS) {
        test(`${path} has no horizontal page scroll at ${width}px ${glass ? 'with' : 'without'} glass mode`, async ({
          page
        }) => {
          await page.setViewportSize({ width, height: 800 });
          await page.goto(path);
          await revealAll(page);

          if (glass) await enableGlass(page);

          const size = await readOverflow(page);

          expect(size.document).toBeLessThanOrEqual(size.client);
          expect(size.body).toBeLessThanOrEqual(size.client);
        });
      }
    }
  }
}
