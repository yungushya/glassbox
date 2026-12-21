import type { Page } from '@playwright/test';

export const canvasHash = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const canvas = document.querySelector<HTMLCanvasElement>(target);
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) return 'missing';

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let hash = 0;

    for (let i = 0; i < data.length; i += 61) {
      hash = (Math.imul(hash, 31) + (data[i] ?? 0)) | 0;
    }

    return String(hash);
  }, selector);

export const canvasColors = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const canvas = document.querySelector<HTMLCanvasElement>(target);
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) return 0;

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const seen = new Set<number>();

    for (let i = 0; i < data.length; i += 4 * 97) {
      seen.add(
        ((data[i] ?? 0) << 16) | ((data[i + 1] ?? 0) << 8) | (data[i + 2] ?? 0)
      );
    }

    return seen.size;
  }, selector);

export const isDecorAnimating = async (
  page: Page,
  selector: string,
  waitMs = 1000
) => {
  const first = await canvasHash(page, selector);

  await page.waitForTimeout(waitMs);

  return first !== (await canvasHash(page, selector));
};
