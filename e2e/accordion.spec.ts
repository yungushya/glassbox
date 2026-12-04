import { expect, test } from '@playwright/test';

import { openPage, WORKFLOW_PATH } from './helpers/glass';

test('accordion opens with Enter and Space and highlights the open item', async ({
  page
}) => {
  await openPage(page, WORKFLOW_PATH);

  const item = page.locator('[data-notes-stage]').first();
  const button = item.locator(':scope > button');
  const panel = item.locator('[role="region"]');

  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();

  const closedBorder = await item.evaluate(
    (node) => getComputedStyle(node).borderTopColor
  );

  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeVisible();
  await expect
    .poll(() => item.evaluate((node) => getComputedStyle(node).borderTopColor))
    .not.toBe(closedBorder);

  await page.keyboard.press('Space');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toBeHidden();
});

test('accordion height animates with tokens and is instant when reduced', async ({
  page
}) => {
  await openPage(page, WORKFLOW_PATH);

  const collapse = page.locator('[data-notes-stage] [data-collapse]').first();

  expect(
    await collapse.evaluate((node) => getComputedStyle(node).transitionDuration)
  ).toContain('0.24s');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() =>
      collapse.evaluate((node) => getComputedStyle(node).transitionDuration)
    )
    .toBe('0s');
});
