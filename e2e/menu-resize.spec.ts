import { expect, type Page, test } from '@playwright/test';

const MENU_PROPERTIES = [
  'clip-path',
  'visibility',
  'opacity',
  'translate',
  'grid-template-rows'
];

const nextFrames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );

const countMenuMotion = (page: Page) =>
  page.evaluate(
    (properties) =>
      document
        .getElementById('site-menu')
        ?.getAnimations({ subtree: true })
        .filter(
          (animation) =>
            animation instanceof CSSTransition &&
            properties.includes(animation.transitionProperty)
        ).length ?? -1,
    MENU_PROPERTIES
  );

test('narrowing the window shows the header without a closing animation', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  await expect(page.locator('#site-menu')).not.toHaveAttribute('inert', '');

  await page.setViewportSize({ width: 390, height: 800 });
  await nextFrames(page);

  expect(await countMenuMotion(page)).toBe(0);
  await expect(
    page.getByRole('button', { name: 'Меню', exact: true })
  ).toBeVisible();
  await expect(page.locator('#site-menu')).toHaveAttribute('inert', '');
});

test('widening the window shows the rail without a menu animation', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  await expect(page.locator('#site-menu')).toHaveAttribute('inert', '');

  await page.setViewportSize({ width: 1440, height: 800 });
  await nextFrames(page);

  expect(await countMenuMotion(page)).toBe(0);
  await expect(page.locator('#site-menu')).not.toHaveAttribute('inert', '');
});

test('opening the menu on a narrow window still animates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');

  await page.getByRole('button', { name: 'Меню', exact: true }).click();

  expect(await countMenuMotion(page)).toBeGreaterThan(0);
});
