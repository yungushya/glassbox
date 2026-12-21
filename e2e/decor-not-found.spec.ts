import { expect, type Page, test } from '@playwright/test';

const CIRCLES = '[data-decor="circles"] [data-circle]';
const PAGES = [
  { path: '/nope', home: 'На главную', root: '/' },
  { path: '/en/nope', home: 'Home', root: '/en' }
] as const;

const centers = (page: Page) =>
  page.locator(CIRCLES).evaluateAll((nodes) =>
    nodes.map((node) => {
      const rect = node.getBoundingClientRect();

      return [rect.x + rect.width / 2, rect.y + rect.height / 2];
    })
  );

const travel = (a: number[][], b: number[][]) =>
  a.reduce(
    (sum, point, i) =>
      sum +
      Math.hypot(
        (b[i]?.[0] ?? 0) - (point[0] ?? 0),
        (b[i]?.[1] ?? 0) - (point[1] ?? 0)
      ),
    0
  );

for (const { path, home, root } of PAGES) {
  test.describe(`404 ${path}`, () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('circles are drawn, drift at rest and stand in Glass mode', async ({
      page
    }) => {
      await page.goto(path);
      await expect(page.locator('[data-decor="circles"]')).toHaveAttribute(
        'aria-hidden',
        'true'
      );

      const count = await page.locator(CIRCLES).count();

      expect(count).toBeGreaterThanOrEqual(4);
      expect(count).toBeLessThanOrEqual(6);
      await expect(page.locator('[data-ring="true"]').first()).toBeVisible();

      const first = await centers(page);

      await page.waitForTimeout(1500);

      expect(travel(first, await centers(page))).toBeGreaterThan(1);

      await page.evaluate(() => {
        document.documentElement.dataset.glass = 'on';
      });
      await page.waitForTimeout(300);

      const still = await centers(page);

      await page.waitForTimeout(800);

      expect(travel(still, await centers(page))).toBeLessThan(0.5);
    });

    test('circles lean toward the cursor', async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(500);

      const target = page.locator('[data-circle="white-medium"]');
      const start = await target.boundingBox();

      if (!start) throw new Error('circle not found');

      const cy = start.y + start.height / 2;
      const cx = start.x + start.width / 2;
      const shift = async (pointerX: number) => {
        const from = await target.boundingBox();

        await page.mouse.move(pointerX, cy, { steps: 6 });
        await page.waitForTimeout(1500);

        const to = await target.boundingBox();

        return (to?.x ?? 0) - (from?.x ?? 0);
      };

      const toLeft = await shift(cx - 220);
      const toRight = await shift(cx + 220);

      expect(toRight - toLeft).toBeGreaterThan(40);
    });

    test('circles do not catch the pointer and do not shift layout', async ({
      page
    }) => {
      await page.goto(path);

      const pointerEvents = await page
        .locator('[data-decor="circles"]')
        .evaluate((node) => getComputedStyle(node).pointerEvents);
      const before = await page.locator('h1').boundingBox();
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      );

      await page.evaluate(() =>
        document.querySelectorAll('[data-decor]').forEach((n) => n.remove())
      );

      expect(pointerEvents).toBe('none');
      expect(overflow).toBeLessThanOrEqual(0);
      expect(await page.locator('h1').boundingBox()).toEqual(before);
    });

    test('home button is reachable by keyboard and leads home', async ({
      page
    }) => {
      await page.goto(path);

      const link = page.getByRole('link', { name: home, exact: true });

      await page.keyboard.press('Tab');
      await expect
        .poll(async () => {
          while (!(await link.evaluate((n) => n === document.activeElement))) {
            await page.keyboard.press('Tab');
          }

          return true;
        })
        .toBe(true);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(new RegExp(`${root}$`));
    });

    test('mouse pushes the button away, then it can be caught', async ({
      page
    }) => {
      await page.goto(path);

      const wrapper = page.getByTestId('runaway-home');
      const link = page.getByRole('link', { name: home, exact: true });
      const start = await link.boundingBox();

      if (!start) throw new Error('button not found');

      const cx = start.x + start.width / 2;
      const cy = start.y + start.height / 2;

      await page.mouse.move(cx + 260, cy);
      await page.mouse.move(cx + 20, cy, { steps: 12 });
      await page.waitForTimeout(500);

      const moved = await link.boundingBox();

      expect(
        Math.hypot((moved?.x ?? 0) - start.x, (moved?.y ?? 0) - start.y)
      ).toBeGreaterThan(40);

      for (let i = 0; i < 6; i += 1) {
        await page.mouse.move(cx + 900, cy + 300, { steps: 6 });
        await page.waitForTimeout(700);

        const home1 = await link.boundingBox();

        if (!home1) throw new Error('button lost');

        await page.mouse.move(home1.x + home1.width / 2 - 40, home1.y + 20, {
          steps: 10
        });
        await page.waitForTimeout(250);
      }

      await page.mouse.move(cx + 900, cy + 300, { steps: 6 });
      await page.waitForTimeout(900);
      await expect(wrapper).toBeVisible();
      await link.click({ timeout: 5000 });
      await expect(page).toHaveURL(new RegExp(`${root}$`));
    });
  });

  test.describe(`404 ${path} reduced motion`, () => {
    test.use({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce'
    });

    test('circles stand still and the button stays put', async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(500);

      const first = await centers(page);

      await page.mouse.move(700, 300);
      await page.mouse.move(900, 500, { steps: 10 });
      await page.waitForTimeout(800);

      expect(travel(first, await centers(page))).toBeLessThan(0.5);

      const link = page.getByRole('link', { name: home, exact: true });
      const start = await link.boundingBox();

      if (!start) throw new Error('button not found');

      await page.mouse.move(start.x + start.width + 200, start.y);
      await page.mouse.move(start.x + start.width / 2, start.y + 10, {
        steps: 12
      });
      await page.waitForTimeout(500);

      expect(await link.boundingBox()).toEqual(start);
    });
  });

  test.describe(`404 ${path} touch`, () => {
    test.use({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 800 }
    });

    test('button is a plain link on touch screens', async ({ page }) => {
      await page.goto(path);

      const link = page.getByRole('link', { name: home, exact: true });
      const start = await link.boundingBox();

      await page.waitForTimeout(500);

      expect(await link.boundingBox()).toEqual(start);
      await link.tap();
      await expect(page).toHaveURL(new RegExp(`${root}$`));
    });
  });
}
