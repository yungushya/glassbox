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
