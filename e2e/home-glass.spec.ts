import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { enableGlass } from './helpers/glass';
import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';
import { LOCALES, MOBILE_WIDTHS, NARROW_PX, SCHEMES, WIDE_PX } from './matrix';

const HEIGHT_PX = 800;

const headerButton = (page: Page) =>
  page
    .locator('[data-site-header]')
    .getByRole('button', { name: 'Glass mode', exact: true });

const sectionOrder = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('main section')).map(
      (section) => section.id
    )
  );

for (const width of MOBILE_WIDTHS) {
  test.describe(`home glass blocks at ${width}px`, () => {
    test.use({
      colorScheme: 'light',
      viewport: { width, height: HEIGHT_PX }
    });

    test('hero has no Glass mode button, the header button toggles the mode', async ({
      page
    }) => {
      await page.goto('/');

      await expect(
        page.locator('#intro').getByRole('button', { name: /Glass mode/ })
      ).toHaveCount(0);
      await expect(page.locator('#intro button')).toHaveCount(0);
      await expect(headerButton(page)).toHaveAttribute('aria-pressed', 'false');

      await headerButton(page).click();

      await expect(headerButton(page)).toHaveAttribute('aria-pressed', 'true');

      await headerButton(page).click();

      await expect(headerButton(page)).toHaveAttribute('aria-pressed', 'false');
    });

    test('Glass mode block stands before the how it works block', async ({
      page
    }) => {
      await page.goto('/');
      await revealAll(page);

      const order = await sectionOrder(page);

      expect(order.indexOf('glass')).toBeGreaterThan(order.indexOf('intro'));
      expect(order.indexOf('glass')).toBeLessThan(order.indexOf('how'));

      const glass = page.locator('#glass');

      await expect(
        glass.getByRole('heading', { level: 2, name: 'Что такое Glass mode' })
      ).toBeVisible();
      await expect(
        glass.getByTestId('glass-intro-items').locator('li')
      ).toHaveCount(5);
      await expect(glass).toContainText(/кнопка со значком сканера в шапке/i);
      await expect(page.locator('#how ol > li')).toHaveCount(3);
      await expect(page.locator('#how ul')).toHaveCount(0);
    });

    test('has no horizontal scroll', async ({ page }) => {
      await page.goto('/');
      await revealAll(page);

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      );

      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test('route markers are hidden and the indent is zero at 375px', async ({
  page
}) => {
  await page.setViewportSize({ width: NARROW_PX, height: HEIGHT_PX });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await revealAll(page);

  const state = await page.evaluate(() => {
    const inner = document.querySelector<HTMLElement>('main > div');
    const section = document.querySelector<HTMLElement>('#how');
    const container = inner?.getBoundingClientRect();
    const content = section?.getBoundingClientRect();

    return {
      paddingLeft: inner ? parseFloat(getComputedStyle(inner).paddingLeft) : -1,
      markers: Array.from(document.querySelectorAll('main [data-active]')).map(
        (mark) =>
          getComputedStyle(mark).display === 'none' || !mark.checkVisibility()
      ),
      leftGap: container && content ? content.left - container.left : -1,
      widthGap: container && content ? container.width - content.width : -1,
      list: document.querySelector('#how ol')?.tagName
    };
  });

  expect(state.markers.length).toBeGreaterThan(0);
  expect(state.markers.every(Boolean)).toBe(true);
  expect(state.paddingLeft).toBe(0);
  expect(state.leftGap).toBeLessThanOrEqual(1);
  expect(state.widthGap).toBeLessThanOrEqual(1);
  expect(state.list).toBe('OL');
});

test('route markers stay visible at 1440px', async ({ page }) => {
  await page.setViewportSize({ width: WIDE_PX, height: HEIGHT_PX });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await revealAll(page);

  const visible = await page.evaluate(() =>
    Array.from(document.querySelectorAll('main section [data-active]')).map(
      (mark) => mark.checkVisibility()
    )
  );

  expect(visible.length).toBeGreaterThan(0);
  expect(visible.every(Boolean)).toBe(true);

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  );

  expect(overflow).toBeLessThanOrEqual(0);
});

test('english home has no hero button and the Glass mode block comes first', async ({
  page
}) => {
  await page.setViewportSize({ width: WIDE_PX, height: HEIGHT_PX });
  await page.goto('/en');
  await revealAll(page);

  await expect(page.locator('#intro button')).toHaveCount(0);
  await expect(
    page.locator('#glass').getByRole('heading', { level: 2 })
  ).toHaveText('What Glass mode is');

  const order = await sectionOrder(page);

  expect(order.indexOf('glass')).toBeLessThan(order.indexOf('how'));
});

for (const { name, prefix } of LOCALES) {
  for (const colorScheme of SCHEMES) {
    test(`${name} home has no axe violations with glass mode on in ${colorScheme} theme`, async ({
      page
    }) => {
      await page.setViewportSize({ width: WIDE_PX, height: 900 });
      await page.emulateMedia({ colorScheme });
      await page.goto(prefix || '/');
      await revealAll(page);
      await enableGlass(page);
      await settleAnimations(page);

      const results = await new AxeBuilder({ page })
        .disableRules(['heading-order'])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
}
