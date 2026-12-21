import { expect, type Page, test } from '@playwright/test';

import en from '../src/messages/en.json';
import ru from '../src/messages/ru.json';
import { enableGlass } from './helpers/glass';

const LOCALES = [
  { path: '/', messages: ru },
  { path: '/en', messages: en }
] as const;

const FX = '[data-text-fx]';

const overflow = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  );

const wiggle = async (page: Page) => {
  const box = await page.locator('#intro h1').boundingBox();

  if (!box) throw new Error('title not found');

  for (let i = 0; i < 24; i += 1) {
    await page.mouse.move(
      box.x + 10 + (i * (box.width - 20)) / 24,
      box.y + box.height / 2 + (i % 2) * 24
    );
  }
};

const echoOpacities = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-echo]')).map(
      (node) => Number(node.style.opacity || 0)
    )
  );

for (const { path, messages } of LOCALES) {
  test.describe(`text effects ${path}`, () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('headings keep their full readable name', async ({ page }) => {
      await page.goto(path);

      await expect(
        page.getByRole('heading', { name: messages.landing.glass.title })
      ).toHaveCount(1);
      await expect(
        page.getByRole('heading', { name: messages.landing.how.title })
      ).toHaveCount(1);
      await expect(
        page.getByRole('heading', {
          level: 1,
          name: new RegExp(
            messages.landing.hero.title.replace(/[\s-]+/g, '[\\s-]*'),
            'i'
          )
        })
      ).toHaveCount(1);
      await expect(page.locator(`${FX} [data-ch]`).first()).toBeAttached();

      const hidden = await page
        .locator(FX)
        .evaluateAll((nodes) =>
          nodes.every((node) => node.getAttribute('aria-hidden') === 'true')
        );

      expect(hidden).toBe(true);
    });

    test('no horizontal scroll with effects active', async ({ page }) => {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await wiggle(page);
        await page.mouse.move(width / 2, 500);
        await page.locator(FX).first().scrollIntoViewIfNeeded();
        await page.waitForTimeout(900);

        expect(await overflow(page)).toBeLessThanOrEqual(0);
      }
    });

    test('reveal runs once when the heading enters the view', async ({
      page
    }) => {
      await page.goto(path);

      const fx = page.locator(`${FX}[data-text-fx="reveal"]`).first();

      await expect(fx).toHaveAttribute('data-fx', 'armed');
      await fx.scrollIntoViewIfNeeded();
      await expect(fx).toHaveAttribute('data-fx', 'in');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await expect(fx).toHaveAttribute('data-fx', 'in');
    });

    test('scramble on hover returns to the source text', async ({ page }) => {
      await page.goto(path);

      const heading = page.getByRole('heading', {
        name: messages.landing.how.title
      });

      await heading.scrollIntoViewIfNeeded();

      const before = await heading.boundingBox();

      await heading.hover();
      await page.waitForTimeout(250);

      expect(await heading.innerText()).not.toBe(messages.landing.how.title);

      await expect
        .poll(() => heading.innerText(), { timeout: 3000 })
        .toBe(messages.landing.how.title);

      const after = await heading.boundingBox();

      expect(after?.width).toBe(before?.width);
      expect(after?.height).toBe(before?.height);
    });

    test('hero echo follows the mouse and settles', async ({ page }) => {
      await page.goto(path);
      await wiggle(page);

      expect(Math.max(...(await echoOpacities(page)))).toBeGreaterThan(0.3);

      await page.mouse.move(700, 700);
      await expect
        .poll(async () => Math.max(...(await echoOpacities(page))), {
          timeout: 4000
        })
        .toBeLessThan(0.05);
    });

    test('glass mode stops effects, marquee and keeps frames', async ({
      page
    }) => {
      await page.goto(path);
      await enableGlass(page);
      await page.evaluate(() => window.scrollTo(0, 0));

      const marquee = page.locator('[data-marquee]');
      const track = marquee.locator('> div');
      const position = () =>
        track.evaluate(
          (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m41
        );

      await expect(marquee).toHaveAttribute('data-state', 'paused');

      const still = await position();

      await page.waitForTimeout(500);

      expect(await position()).toBe(still);

      await wiggle(page);
      await page.waitForTimeout(300);

      expect(Math.max(...(await echoOpacities(page)))).toBe(0);
      await expect(page.locator('[data-glass-frame]').first()).toBeVisible();
    });
  });
}

test.describe('text effects with reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('final text at once, no echo, marquee still', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator(`${FX}[data-fx]`)).toHaveCount(0);

    await page.getByRole('heading', { name: ru.landing.how.title }).hover();
    await page.waitForTimeout(250);

    expect(
      await page
        .getByRole('heading', { name: ru.landing.how.title })
        .innerText()
    ).toBe(ru.landing.how.title);

    await wiggle(page);

    expect(Math.max(...(await echoOpacities(page)))).toBe(0);
    await expect(page.locator('[data-marquee]')).toHaveAttribute(
      'data-state',
      'paused'
    );
  });
});

test.describe('text effects with a coarse pointer', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true
  });

  test('final text at once and no echo', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator(`${FX}[data-fx]`)).toHaveCount(0);

    const heading = page.getByRole('heading', { name: ru.landing.how.title });

    await heading.scrollIntoViewIfNeeded();
    await heading.dispatchEvent('pointerenter');
    await page.waitForTimeout(250);

    expect(await heading.innerText()).toBe(ru.landing.how.title);
    expect(Math.max(...(await echoOpacities(page)))).toBe(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});
