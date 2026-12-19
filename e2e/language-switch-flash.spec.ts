import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const SWITCHES = 6;
const MAX_LIGHT_LUMINANCE = 0.2;

interface IFlashReport {
  frames: number;
  lightFrames: number;
  marker: number;
}

const startSampling = (page: Page) =>
  page.evaluate((maxLuminance) => {
    const state = { frames: 0, lightFrames: 0, isRunning: true };

    (window as unknown as { __flash: typeof state; __marker: number }).__flash =
      state;
    (window as unknown as { __marker: number }).__marker = 1;

    const luminance = (color: string) => {
      const [r = 255, g = 255, b = 255] = (color.match(/\d+(\.\d+)?/g) ?? [])
        .slice(0, 3)
        .map(Number);

      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    };

    const tick = () => {
      const html = getComputedStyle(document.documentElement).backgroundColor;
      const body = getComputedStyle(document.body).backgroundColor;

      state.frames += 1;

      if (luminance(html) > maxLuminance || luminance(body) > maxLuminance)
        state.lightFrames += 1;

      if (state.isRunning) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, MAX_LIGHT_LUMINANCE);

const stopSampling = (page: Page) =>
  page.evaluate(() => {
    const state = (
      window as unknown as { __flash: IFlashReport & { isRunning: boolean } }
    ).__flash;

    state.isRunning = false;

    return {
      frames: state.frames,
      lightFrames: state.lightFrames,
      marker: (window as unknown as { __marker: number }).__marker
    };
  });

for (const path of ['/', '/orders']) {
  test(`language switch on ${path} keeps a dark background and the document`, async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(path);
    await revealAll(page);
    await expect(page.locator('html')).toHaveClass(/dark/);

    let loads = 0;

    page.on('load', () => {
      loads += 1;
    });

    await startSampling(page);

    for (let index = 0; index < SWITCHES; index += 1) {
      const next = index % 2 === 0 ? 'en' : 'ru';

      await page.locator('header a[hreflang]:visible').click();
      await expect(page.locator('html')).toHaveAttribute('lang', next);
      await expect(page.locator('html')).toHaveClass(/dark/);
    }

    const report = await stopSampling(page);

    expect(report.frames).toBeGreaterThan(SWITCHES);
    expect(report.lightFrames).toBe(0);
    expect(report.marker).toBe(1);
    expect(loads).toBe(0);
  });
}
