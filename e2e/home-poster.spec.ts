import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const WIDTHS = [375, 768, 1440] as const;
const MARQUEE = '[data-marquee]';
const CURSOR = '[data-poster-cursor]';

for (const width of WIDTHS) {
  test(`home slabs are full-bleed and numbered at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await revealAll(page);

    const slabs = await page.evaluate(() => {
      const main = document.querySelector('main');
      const mainRect = main?.getBoundingClientRect();

      return Array.from(document.querySelectorAll('main section')).map(
        (section) => {
          const rect = section.getBoundingClientRect();
          const mark = section.querySelector('[data-active]');

          return {
            id: section.id,
            surface: section.getAttribute('data-surface'),
            isFlush:
              Math.abs(rect.left - (mainRect?.left ?? 0)) <= 1 &&
              Math.abs(rect.right - (mainRect?.right ?? 0)) <= 1,
            mark: mark?.textContent ?? null,
            isMarkShown: mark ? mark.checkVisibility() : false
          };
        }
      );
    });

    expect(slabs.map((slab) => slab.id)).toEqual(['intro', 'glass', 'how']);
    expect(slabs.map((slab) => slab.surface)).toEqual([
      'cobalt',
      'dark',
      'lime'
    ]);
    expect(slabs.every((slab) => slab.isFlush)).toBe(true);
    expect(slabs.map((slab) => slab.mark)).toEqual(['1', '2', '3']);
    expect(slabs.every((slab) => slab.isMarkShown)).toBe(width >= 768);
  });
}

test('marquee is decorative, hidden from assistive tech and pauses on hover', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const marquee = page.locator(MARQUEE);
  const track = marquee.locator('> div');
  const state = () =>
    track.evaluate((node) => getComputedStyle(node).animationPlayState);

  await expect(marquee).toHaveAttribute('aria-hidden', 'true');
  await expect(marquee.locator('a, button, input')).toHaveCount(0);
  expect(await state()).toBe('running');

  await marquee.hover();

  await expect.poll(state).toBe('paused');

  await page.mouse.move(5, 5);

  await expect.poll(state).toBe('running');
});

test('marquee stays still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const name = await page
    .locator(`${MARQUEE} > div`)
    .evaluate((node) => getComputedStyle(node).animationName);

  expect(name).toBe('none');
});

test('hero title weight eases down while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const title = page.locator('#intro h1');
  const weight = () =>
    title.evaluate((node) => getComputedStyle(node).fontWeight);

  expect(await weight()).toBe('900');

  await page.evaluate(() => window.scrollTo(0, 700));

  await expect.poll(async () => Number(await weight())).toBeLessThan(500);
});

test('cursor ring follows a fine pointer and is hidden for reduced motion', async ({
  page,
  browser
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const ring = page.locator(CURSOR);

  await expect(ring).toHaveCount(1);
  await expect(ring).toHaveCSS('mix-blend-mode', 'difference');
  await expect(ring).toHaveCSS('pointer-events', 'none');
  await expect(ring).toHaveAttribute('aria-hidden', 'true');
  await expect(ring).toHaveCSS('opacity', '0');

  await page.mouse.move(400, 300);

  await expect(ring).toHaveAttribute('data-on', 'true');
  await expect(ring).toHaveCSS('opacity', '1');

  await page.mouse.move(100, 100);
  await page.getByRole('link', { name: 'Заказы' }).first().hover();

  await expect(ring).toHaveAttribute('data-hot', 'true');

  const reduced = await browser.newContext({ reducedMotion: 'reduce' });
  const reducedPage = await reduced.newPage();

  await reducedPage.goto(page.url());
  await expect(reducedPage.locator(CURSOR)).toHaveCount(0);
  await reduced.close();
});

test('cursor ring is absent without a fine pointer', async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 }
  });
  const page = await context.newPage();

  await page.goto('/');
  await page.waitForLoadState('networkidle');

  await expect(page.locator(CURSOR)).toHaveCount(0);
  await context.close();
});

test('cursor does not block selection or clicks', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.mouse.move(300, 400);

  const target = await page.evaluate(() => {
    const ring = document.querySelector('[data-poster-cursor]');
    const hit = document.elementFromPoint(300, 400);

    return { ringHit: ring === hit, hasHit: Boolean(hit) };
  });

  expect(target.hasHit).toBe(true);
  expect(target.ringHit).toBe(false);
});
