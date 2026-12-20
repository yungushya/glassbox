import { expect, test } from '@playwright/test';

import { FORM_PATH, openOrderForm } from './helpers/orderForm';
import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';

const CONTROLS = 'main input:not([type=checkbox]), main button[aria-haspopup]';
const FIELD_HEIGHT = 60;

test('fields are exactly 60px tall on the form and the table filters', async ({
  page
}) => {
  await openOrderForm(page);

  const formHeights = await page
    .locator(CONTROLS)
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));

  expect(formHeights.length).toBeGreaterThan(2);
  for (const height of formHeights) expect(height).toBe(FIELD_HEIGHT);

  const textarea = await page
    .locator('main textarea')
    .evaluate((el) => el.getBoundingClientRect().height);

  expect(textarea).toBeGreaterThanOrEqual(128);

  await page.goto('/orders/table');
  await revealAll(page);

  const tableHeights = await page
    .locator(CONTROLS)
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));

  expect(tableHeights.length).toBeGreaterThan(0);
  for (const height of tableHeights) expect(height).toBe(FIELD_HEIGHT);
});

test('hovering an invalid field casts the same shadow as a valid one', async ({
  page
}) => {
  await page.goto(FORM_PATH);
  await revealAll(page);

  const name = page.locator('main input').nth(1);

  await name.hover();
  await settleAnimations(page);

  const valid = await name.evaluate((el) => getComputedStyle(el).boxShadow);

  expect(valid).not.toBe('none');

  await page.getByRole('button', { name: /отправить/i }).click();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await page.mouse.move(0, 0);
  await name.hover();
  await settleAnimations(page);

  const invalid = await name.evaluate((el) => getComputedStyle(el).boxShadow);

  expect(invalid).toContain('0px');
  expect(invalid).not.toBe('none');
  expect(invalid.replace(/rgba?\([^)]*\)/g, '')).toBe(
    valid.replace(/rgba?\([^)]*\)/g, '')
  );
});

test('closed hint and error blocks take no space', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await openOrderForm(page);
    await settleAnimations(page);

    const heights = await page
      .locator('main form [data-collapse="closed"]')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));

    expect(heights.length).toBeGreaterThan(3);
    for (const height of heights) expect(height).toBe(0);
  }
});
