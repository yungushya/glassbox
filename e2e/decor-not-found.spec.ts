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

const overlap = (page: Page) =>
  page.evaluate(() => {
    const box = document
      .querySelector('[data-decor-keepout]')
      ?.getBoundingClientRect();

    if (!box) throw new Error('text column not found');

    let smallest = Infinity;

    document
      .querySelectorAll('[data-decor="circles"] [data-circle]')
      .forEach((node) => {
        const rect = node.getBoundingClientRect();
        const cx = rect.x + rect.width / 2;
        const cy = rect.y + rect.height / 2;
        const nearX = Math.min(box.right, Math.max(box.left, cx));
        const nearY = Math.min(box.bottom, Math.max(box.top, cy));
        const gap = Math.hypot(cx - nearX, cy - nearY) - rect.width / 2;

        smallest = Math.min(smallest, gap);
      });

    return smallest;
  });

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

    test('circles never enter the text column while drifting and chasing the cursor', async ({
      page
    }) => {
      await page.goto(path);
      await page.waitForTimeout(500);

      const worst: number[] = [];
      const spots = [
        [900, 120],
        [1000, 450],
        [900, 800],
        [500, 880],
        [150, 450],
        [700, 40]
      ] as const;

      for (const [x, y] of spots) {
        await page.mouse.move(x, y, { steps: 8 });

        for (let i = 0; i < 4; i += 1) {
          await page.waitForTimeout(250);
          worst.push(await overlap(page));
        }
      }

      expect(Math.min(...worst)).toBeGreaterThanOrEqual(0);
    });

    test('click on the background pulses two circles and sends one ring', async ({
      page
    }) => {
      await page.goto(path);
      await expect(page.locator(CIRCLES).first()).toHaveAttribute(
        'style',
        /translate3d/
      );
      await page.waitForTimeout(500);

      const widths = () =>
        page
          .locator(CIRCLES)
          .evaluateAll((nodes) =>
            nodes.map((node) => node.getBoundingClientRect().width)
          );
      const ring = page.locator('[data-decor-ring]');
      const before = await widths();

      await expect(ring).toHaveCSS('opacity', '0');

      const sampling = page.evaluate(
        ({ selector, base }) =>
          new Promise<{ peak: number[]; ringOpacity: number }>((resolve) => {
            const nodes = [...document.querySelectorAll(selector)];
            const ringNode = document.querySelector('[data-decor-ring]');
            const peak = base.map(() => 1);
            let ringOpacity = 0;
            const end = performance.now() + 600;

            const tick = () => {
              nodes.forEach((node, index) => {
                const ratio =
                  node.getBoundingClientRect().width / (base[index] ?? 1);

                peak[index] = Math.max(peak[index] ?? 1, ratio);
              });
              ringOpacity = Math.max(
                ringOpacity,
                ringNode ? Number(getComputedStyle(ringNode).opacity) : 0
              );

              if (performance.now() < end) requestAnimationFrame(tick);
              else resolve({ peak, ringOpacity });
            };

            tick();
          }),
        { selector: CIRCLES, base: before }
      );

      await page.mouse.click(1250, 300);

      const { peak, ringOpacity } = await sampling;
      const grown = peak.filter((value) => value > 1.02);

      expect(grown).toHaveLength(2);
      grown.forEach((value) => {
        expect(value).toBeGreaterThan(1.04);
        expect(value).toBeLessThan(1.1);
      });
      expect(ringOpacity).toBeGreaterThan(0);

      await page.waitForTimeout(1200);
      await expect(ring).toHaveCSS('opacity', '0');
      expect(
        (await widths()).map((value, index) => value / (before[index] ?? 1))
      ).toEqual(before.map(() => expect.closeTo(1, 2)));
    });

    test('click on the text column or the button gives no pulse', async ({
      page
    }) => {
      await page.goto(path);
      await page.waitForTimeout(400);
      await page.mouse.click(400, 300);
      await page.waitForTimeout(150);
      await expect(page.locator('[data-decor-ring]')).toHaveCSS('opacity', '0');
    });

    test('has no horizontal scroll', async ({ page }) => {
      await page.goto(path);

      for (const size of [
        { width: 1440, height: 900 },
        { width: 390, height: 844 }
      ]) {
        await page.setViewportSize(size);
        await page.waitForTimeout(300);
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth
          )
        ).toBeLessThanOrEqual(0);
      }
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

    test('button runs from the mouse twice, then can be caught', async ({
      page
    }) => {
      await page.goto(path);

      const link = page.getByRole('link', { name: home, exact: true });
      const start = await link.boundingBox();

      if (!start) throw new Error('button not found');

      const cx = start.x + start.width / 2;
      const cy = start.y + start.height / 2;
      const shifts: number[] = [];

      for (let i = 0; i < 3; i += 1) {
        await page.mouse.move(cx + 260, cy);
        await page.mouse.move(cx + 20, cy, { steps: 14 });
        await page.waitForTimeout(600);

        const box = await link.boundingBox();

        shifts.push(
          Math.hypot((box?.x ?? 0) - start.x, (box?.y ?? 0) - start.y)
        );
        expect(box?.x).toBeGreaterThanOrEqual(0);
        expect(box?.y).toBeGreaterThanOrEqual(0);
        expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(1440);
        expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(900);
        await page.mouse.move(1300, 850, { steps: 6 });
        await page.waitForTimeout(900);
      }

      shifts.slice(0, 2).forEach((shift) => expect(shift).toBeGreaterThan(20));
      expect(shifts[2]).toBeLessThan(5);

      await page.mouse.move(cx + 260, cy);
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

      await page.mouse.click(1250, 300);
      await page.waitForTimeout(150);
      await expect(page.locator('[data-decor-ring]')).toHaveCSS('opacity', '0');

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
