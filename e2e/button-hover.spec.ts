import { expect, type Locator, test } from '@playwright/test';

const getStyle = (
  locator: Locator,
  property: 'backgroundColor' | 'boxShadow'
) =>
  locator.evaluate(
    (element, name) => getComputedStyle(element)[name],
    property
  );

test('hero link button recolors its face on hover, has no shadow and keeps the shell still', async ({
  page
}) => {
  await page.goto('/');

  const button = page.locator('main a[href="#how"]').first();
  const face = button.locator('[data-button-face], [data-magnet-layer]');

  const restColor = await getStyle(face, 'backgroundColor');
  const before = await button.boundingBox();

  await button.hover();

  await expect
    .poll(() => getStyle(face, 'backgroundColor'))
    .not.toBe(restColor);

  expect(await getStyle(face, 'boxShadow')).toBe('none');

  expect(await button.boundingBox()).toEqual(before);
});

test('magnet keeps the visible face inside the hover zone', async ({
  page
}) => {
  await page.goto('/orders/form');

  const button = page.locator('button[type=submit]');

  await button.scrollIntoViewIfNeeded();

  const box = await button.boundingBox();

  if (!box) throw new Error('no box');

  const y = box.y + box.height / 2;

  await page.mouse.move(box.x - 120, y);
  await page.mouse.move(box.x + 2, y, { steps: 30 });

  await expect
    .poll(() => button.evaluate((node) => node.matches(':hover')))
    .toBe(true);

  const faceLeft = await button
    .locator('[data-button-face]')
    .evaluate((node) => node.getBoundingClientRect().left);

  expect(box.x - faceLeft).toBeLessThanOrEqual(8.5);
});
