import { expect, type Page, test } from '@playwright/test';

import {
  enableGlass,
  NOTE_SELECTOR,
  openPage,
  WORKFLOW_PATH
} from './helpers/glass';
import { settleAnimations } from './helpers/settleAnimations';

const TOLERANCE_PX = 1;
const SAMPLES = 14;
const SAMPLE_MS = 40;
const PATHS = [WORKFLOW_PATH, '/stack'] as const;

interface ICardBox {
  top: number;
  height: number;
}

const readCards = (page: Page) =>
  page.evaluate(
    (selector) =>
      Array.from(document.querySelectorAll(selector)).map((card) => {
        const rect = card.getBoundingClientRect();

        return { top: rect.top + window.scrollY, height: rect.height };
      }),
    NOTE_SELECTOR
  );

const expectNoOverlap = (cards: ICardBox[]) => {
  const sorted = [...cards].sort((a, b) => a.top - b.top);

  sorted.slice(1).forEach((card, index) => {
    const previous = sorted[index];

    expect(card.top).toBeGreaterThanOrEqual(
      (previous?.top ?? 0) + (previous?.height ?? 0) - TOLERANCE_PX
    );
  });
};

const getFooterTop = (page: Page) =>
  page.evaluate(
    () =>
      (document.querySelector('footer')?.getBoundingClientRect().top ?? 0) +
      window.scrollY
  );

for (const path of PATHS) {
  test(`collapse all shrinks the cards and keeps them apart on ${path}`, async ({
    page
  }) => {
    await openPage(page, path);
    await enableGlass(page);
    await expect(page.locator(NOTE_SELECTOR).first()).toBeVisible();

    const before = await readCards(page);
    const footerTop = await getFooterTop(page);

    await page.getByRole('button', { name: /Свернуть все/ }).click();

    await settleAnimations(page);

    const collapsed = await readCards(page);

    expect(collapsed).toHaveLength(before.length);
    collapsed.forEach((card, index) => {
      expect(card.height).toBeLessThanOrEqual(
        (before[index]?.height ?? 0) + TOLERANCE_PX
      );
      expect(card.top + card.height).toBeLessThanOrEqual(
        footerTop + TOLERANCE_PX
      );
    });
    expect(
      collapsed.some(
        (card, index) => card.height < (before[index]?.height ?? 0)
      )
    ).toBe(true);
    expectNoOverlap(collapsed);

    await page.getByRole('button', { name: /Развернуть все/ }).click();
    await page.waitForTimeout(SAMPLES * SAMPLE_MS);
    await settleAnimations(page);

    const expanded = await readCards(page);

    expanded.forEach((card, index) => {
      expect(
        Math.abs(card.top - (before[index]?.top ?? 0))
      ).toBeLessThanOrEqual(TOLERANCE_PX);
      expect(
        Math.abs(card.height - (before[index]?.height ?? 0))
      ).toBeLessThanOrEqual(TOLERANCE_PX);
    });
    expectNoOverlap(expanded);
  });
}

test('collapse is instant with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page, WORKFLOW_PATH);
  await enableGlass(page);

  const before = await readCards(page);

  await page.getByRole('button', { name: /Свернуть все/ }).click();
  await expect
    .poll(async () => (await readCards(page))[0]?.height ?? 0, {
      timeout: 500
    })
    .toBeLessThan((before[0]?.height ?? 0) - TOLERANCE_PX);

  await expect
    .poll(
      async () => {
        const first = await readCards(page);

        await page.waitForTimeout(100);

        return JSON.stringify(first) === JSON.stringify(await readCards(page));
      },
      { timeout: 1500 }
    )
    .toBe(true);
});
