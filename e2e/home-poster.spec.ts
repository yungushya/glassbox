import { expect, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const WIDTHS = [375, 768, 1440] as const;
const MARQUEE = '[data-marquee]';
const CURSOR = '[data-poster-cursor]';

for (const width of WIDTHS) {
  test(`home slabs are full-bleed without number marks at ${width}px`, async ({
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

          return {
            id: section.id,
            surface: section.getAttribute('data-surface'),
            isFlush:
              Math.abs(rect.left - (mainRect?.left ?? 0)) <= 1 &&
              Math.abs(rect.right - (mainRect?.right ?? 0)) <= 1,
            marks: section.querySelectorAll('[data-active]').length
          };
        }
      );
    });

    expect(slabs.map((slab) => slab.id)).toEqual(['intro', 'glass', 'how']);
    expect(slabs.map((slab) => slab.surface)).toEqual(['cobalt', null, 'lime']);
    expect(slabs.every((slab) => slab.isFlush)).toBe(true);
    expect(slabs.map((slab) => slab.marks)).toEqual([0, 0, 0]);
  });
}

test('marquee is decorative, hidden from assistive tech and holds on hover', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const marquee = page.locator(MARQUEE);
  const track = marquee.locator('> div');
  const position = () =>
    track.evaluate(
      (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m41
    );

  await expect(marquee).toHaveAttribute('aria-hidden', 'true');
  await expect(marquee.locator('a, button, input')).toHaveCount(0);
  await expect(marquee).toHaveAttribute('data-state', 'running');
  await expect.poll(position).toBeLessThan(-1);

  await marquee.hover();
  await page.waitForTimeout(900);

  const held = await position();

  await page.waitForTimeout(400);

  expect(Math.abs((await position()) - held)).toBeLessThan(1);

  await page.mouse.move(5, 5);

  await expect
    .poll(async () => Math.abs((await position()) - held))
    .toBeGreaterThan(5);
});

test('marquee stays still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const marquee = page.locator(MARQUEE);

  await expect(marquee).toHaveAttribute('data-state', 'paused');
  await page.waitForTimeout(500);

  expect(
    await marquee
      .locator('> div')
      .evaluate((node) => getComputedStyle(node).transform)
  ).toBe('none');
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
