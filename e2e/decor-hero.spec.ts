import { expect, type Page, test } from '@playwright/test';

import { canvasColors, canvasHash } from './helpers/decor';
import { enableGlass } from './helpers/glass';

const CANVAS = '#intro [data-decor="dots"] canvas';
const WIDTHS = [390, 768, 1440] as const;

const sweep = async (page: Page, width: number) => {
  await page.mouse.move(width * 0.4, 300);
  await page.mouse.move(width * 0.6, 340, { steps: 10 });
};

for (const width of WIDTHS) {
  test(`hero dot grid keeps layout and scroll at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
    await expect
      .poll(() => canvasColors(page, CANVAS))
      .toBeGreaterThanOrEqual(2);

    const pointerEvents = await page
      .locator(CANVAS)
      .evaluate((node) => getComputedStyle(node).pointerEvents);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    const before = await page.locator('#intro').boundingBox();
    const title = await page.locator('#intro h1').boundingBox();

    await page.evaluate(() =>
      document.querySelectorAll('[data-decor]').forEach((n) => n.remove())
    );

    expect(pointerEvents).toBe('none');
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await page.locator('#intro').boundingBox()).toEqual(before);
    expect(await page.locator('#intro h1').boundingBox()).toEqual(title);
  });
}

test('hero dots react to the cursor and stand in Glass mode', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
  await page.waitForTimeout(500);

  const rest = await canvasHash(page, CANVAS);

  await sweep(page, 1440);
  await page.waitForTimeout(150);

  expect(await canvasHash(page, CANVAS)).not.toBe(rest);

  await page.mouse.move(10, 880);
  await page.waitForTimeout(1500);
  await enableGlass(page);
  await page.waitForTimeout(600);

  const still = await canvasHash(page, CANVAS);

  await sweep(page, 1440);
  await page.waitForTimeout(400);

  expect(await canvasHash(page, CANVAS)).toBe(still);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('hero dots are drawn once and ignore the cursor', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
    await expect
      .poll(() => canvasColors(page, CANVAS))
      .toBeGreaterThanOrEqual(2);

    const rest = await canvasHash(page, CANVAS);

    await sweep(page, 1440);
    await page.waitForTimeout(400);

    expect(await canvasHash(page, CANVAS)).toBe(rest);
  });
});

test('hero dot canvas follows the block size and draws only on the lattice', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 770 });
  await page.goto('/');
  await expect(page.locator(CANVAS)).toHaveCount(1, { timeout: 15_000 });
  await page.waitForTimeout(500);

  const readState = () =>
    page.locator(CANVAS).evaluate((node) => {
      const canvas = node as HTMLCanvasElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const gap = 30;
      const width = Math.round(canvas.offsetWidth);
      const height = Math.round(canvas.offsetHeight);
      const cols = Math.max(2, Math.floor(width / gap));
      const rows = Math.max(2, Math.floor(height / gap));
      const padX = (width - (cols - 1) * gap) / 2;
      const padY = (height - (rows - 1) * gap) / 2;
      const ctx = canvas.getContext('2d');
      const { data } = ctx
        ? ctx.getImageData(0, 0, canvas.width, canvas.height)
        : { data: new Uint8ClampedArray(0) };
      let stray = 0;
      let drawn = 0;
      let rightmost = 0;
      let lowest = 0;

      for (let y = 0; y < canvas.height; y += 1) {
        for (let x = 0; x < canvas.width; x += 1) {
          if ((data[(y * canvas.width + x) * 4 + 3] ?? 0) === 0) continue;

          drawn += 1;

          const cx = x / dpr;
          const cy = y / dpr;
          const nx = padX + Math.round((cx - padX) / gap) * gap;
          const ny = padY + Math.round((cy - padY) / gap) * gap;

          rightmost = Math.max(rightmost, cx);
          lowest = Math.max(lowest, cy);

          if (Math.hypot(cx - nx, cy - ny) > 6) stray += 1;
        }
      }

      return {
        sized:
          canvas.width === Math.round(width * dpr) &&
          canvas.height === Math.round(height * dpr),
        drawn,
        stray,
        rightmost,
        lowest,
        width,
        height
      };
    });

  const settle = async () => {
    await page.mouse.move(10, 760);
    await page.waitForTimeout(1500);
  };

  await sweep(page, 1440);
  await settle();

  let state = await readState();

  expect(state.sized).toBe(true);
  expect(state.stray).toBe(0);
  expect(state.drawn).toBeGreaterThan(0);
  expect(state.width - state.rightmost).toBeLessThan(40);
  expect(state.height - state.lowest).toBeLessThan(40);

  await page.setViewportSize({ width: 1200, height: 700 });
  await page.waitForTimeout(800);
  await sweep(page, 1200);
  await settle();

  state = await readState();

  expect(state.sized).toBe(true);
  expect(state.stray).toBe(0);
  expect(state.width - state.rightmost).toBeLessThan(40);
  expect(state.height - state.lowest).toBeLessThan(40);
});
