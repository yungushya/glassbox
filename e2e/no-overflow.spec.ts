import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';
import { BEHAVIOR_WIDTHS, NARROW_PX, SITE_PATHS, toLocalePath } from './matrix';

const SCAN_TIMEOUT_MS = 15_000;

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

for (const glass of [false, true]) {
  for (const route of SITE_PATHS) {
    for (const width of glass ? [NARROW_PX] : BEHAVIOR_WIDTHS) {
      test(`${route} has no horizontal page scroll at ${width}px ${glass ? 'with' : 'without'} glass mode`, async ({
        page
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route);
        await revealAll(page);

        if (glass) await enableGlass(page);

        const size = await readOverflow(page);

        expect(size.document).toBeLessThanOrEqual(size.client);
        expect(size.body).toBeLessThanOrEqual(size.client);
      });
    }
  }
}

test('english pages have no horizontal page scroll at 375px', async ({
  page
}) => {
  await page.setViewportSize({ width: NARROW_PX, height: 800 });

  for (const route of SITE_PATHS) {
    await page.goto(toLocalePath('/en', route));
    await revealAll(page);

    const size = await readOverflow(page);

    expect(size.document, route).toBeLessThanOrEqual(size.client);
    expect(size.body, route).toBeLessThanOrEqual(size.client);
  }
});
