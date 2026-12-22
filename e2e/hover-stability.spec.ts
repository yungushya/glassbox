import { expect, type Locator, type Page, test } from '@playwright/test';

interface ITarget {
  name: string;
  path: string;
  locate: (page: Page) => Locator;
}

type TSide = 'right' | 'bottom';

const TARGETS: readonly ITarget[] = [
  {
    name: 'round sticker',
    path: '/',
    locate: (page) => page.locator('[data-magnet]:has(textPath)')
  },
  {
    name: 'primary button',
    path: '/orders/form',
    locate: (page) => page.getByRole('button', { name: 'Отправить заявку' })
  },
  {
    name: 'link button',
    path: '/orders',
    locate: (page) => page.getByRole('link', { name: 'Открыть заказ' }).first()
  },
  {
    name: 'secondary button',
    path: '/orders/dashboard',
    locate: (page) =>
      page.getByRole('button', { name: 'Показать данные' }).first()
  },
  {
    name: 'metric tile',
    path: '/orders/dashboard',
    locate: (page) => page.locator('[data-metric]').first()
  }
];

const SIDES: readonly TSide[] = ['right', 'bottom'];

const watchHover = (locator: Locator) =>
  locator.evaluate((element) => {
    const state = { switches: 0 };

    element.addEventListener('mouseenter', () => (state.switches += 1));
    element.addEventListener('mouseleave', () => (state.switches += 1));
    Object.assign(window, { __hover: state });
  });

const readSwitches = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __hover: { switches: number } }).__hover
  );

const resetSwitches = (page: Page) =>
  page.evaluate(() => {
    (window as unknown as { __hover: { switches: number } }).__hover.switches =
      0;
  });

for (const target of TARGETS) {
  for (const side of SIDES) {
    test(`${target.name} keeps a stable hit area when approached from the ${side}`, async ({
      page
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(target.path);

      const element = target.locate(page);

      await element.scrollIntoViewIfNeeded();
      await page.mouse.move(2, 2);
      await watchHover(element);

      const before = await element.boundingBox();

      if (!before) throw new Error('element has no box');

      const isRight = side === 'right';
      const edgeX = isRight
        ? before.x + before.width
        : before.x + before.width / 2;
      const edgeY = isRight
        ? before.y + before.height / 2
        : before.y + before.height;

      await resetSwitches(page);

      for (let offset = 12; offset >= -2; offset -= 1) {
        await page.mouse.move(
          isRight ? edgeX + offset : edgeX,
          isRight ? edgeY : edgeY + offset
        );
        await page.waitForTimeout(24);
      }

      await page.waitForTimeout(600);

      const state = await readSwitches(page);

      expect(await element.boundingBox()).toEqual(before);
      expect(state.switches).toBeLessThanOrEqual(1);
    });
  }
}
