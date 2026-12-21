import { expect, test } from '@playwright/test';

const PAGES = [
  { path: '/nope', home: 'На главную', root: '/' },
  { path: '/en/nope', home: 'Home', root: '/en' }
] as const;

for (const { path, home, root } of PAGES) {
  test.describe(`404 ${path}`, () => {
    test.use({ viewport: { width: 1440, height: 900 } });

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

    test('the button stays put', async ({ page }) => {
      await page.goto(path);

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
