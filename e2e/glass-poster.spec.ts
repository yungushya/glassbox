import { expect, test } from '@playwright/test';

import { enableGlass, SCAN_TIMEOUT_MS } from './helpers/glass';
import { revealAll } from './helpers/revealAll';

const BAND = '[data-glass-scan-band]';
const EDGE = '[data-glass-scan-line]';

test('scan band is a lime strip that flips colors beneath it', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);
  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();

  const band = page.locator(BAND);

  await expect(band).toHaveCount(1);
  await expect(band).toHaveAttribute('aria-hidden', 'true');

  const layers = await band.evaluate((node) =>
    Array.from(node.children).map((layer) => {
      const style = getComputedStyle(layer);

      return {
        blend: style.mixBlendMode,
        pointerEvents: style.pointerEvents,
        height: parseFloat(style.height),
        width: layer.getBoundingClientRect().width,
        parentWidth: document.body.getBoundingClientRect().width
      };
    })
  );

  expect(layers.map((layer) => layer.blend)).toEqual([
    'difference',
    'multiply'
  ]);

  for (const layer of layers) {
    expect(layer.pointerEvents).toBe('none');
    expect(layer.height).toBeGreaterThan(40);
    expect(layer.width).toBeCloseTo(layer.parentWidth, 0);
  }

  const readY = () =>
    band.evaluate((node) =>
      parseFloat(node.style.getPropertyValue('--scan-y'))
    );
  const first = await readY();

  await expect.poll(readY).toBeGreaterThan(first);

  await expect(page.locator(EDGE)).toHaveCount(1);
  await expect(band).toHaveCount(0, { timeout: SCAN_TIMEOUT_MS });
  await expect(page.locator(EDGE)).toHaveCount(0);
});

test('scan band moves with transform only and does not touch layout', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);

  const before = await page.evaluate(
    () => document.documentElement.scrollHeight
  );

  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();
  await expect(page.locator(BAND)).toHaveCount(1);
  await expect
    .poll(() =>
      page
        .locator(BAND)
        .evaluate((node) =>
          parseFloat(node.style.getPropertyValue('--scan-y') || '0')
        )
    )
    .toBeGreaterThan(50);

  const info = await page.evaluate(() => {
    const layer = document.querySelector(
      '[data-glass-scan-band] > div'
    ) as HTMLElement;
    const style = getComputedStyle(layer);

    return {
      position: style.position,
      top: style.top,
      translate: style.translate,
      scrollHeight: document.documentElement.scrollHeight,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth
    };
  });

  expect(info.position).toBe('absolute');
  expect(info.translate).not.toBe('none');
  expect(Math.abs(info.scrollHeight - before)).toBeLessThanOrEqual(1);
  expect(info.scrollWidth).toBeLessThanOrEqual(info.clientWidth);
});

test('with reduced motion there is no band and blocks stay highlighted', async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);
  await enableGlass(page);

  await expect(page.locator(BAND)).toHaveCount(0);
  await expect(page.locator(EDGE)).toHaveCount(0);

  const frames = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-glass-frame]')).map((frame) => {
      const style = getComputedStyle(frame);

      return {
        outlineWidth: parseFloat(style.outlineWidth),
        outlineStyle: style.outlineStyle
      };
    })
  );

  expect(frames.length).toBeGreaterThan(0);

  for (const frame of frames) {
    expect(frame.outlineStyle).not.toBe('none');
    expect(frame.outlineWidth).toBeGreaterThanOrEqual(3);
  }
});

test('dimmed page stays inert and the band never takes pointer input', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);
  await enableGlass(page);

  const state = await page.evaluate(() => {
    const dim = document.querySelector('[data-glass-dim]');

    return {
      dimPointer: dim ? getComputedStyle(dim).pointerEvents : null,
      inertCount: document.querySelectorAll('[data-glass-inert]').length,
      band: document.querySelectorAll('[data-glass-scan-band]').length
    };
  });

  expect(state.dimPointer).toBe('none');
  expect(state.inertCount).toBeGreaterThan(0);
  expect(state.band).toBe(0);
});

test('decorative looping animations pause while glass mode is on', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);

  const readLoops = () =>
    page.evaluate(() =>
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect?.getComputedTiming().iterations === Infinity &&
            (animation as CSSAnimation).animationName !== 'stripes'
        )
        .map((animation) => animation.playState)
    );

  await expect.poll(readLoops).toContain('running');

  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();
  await expect(page.locator('html')).toHaveAttribute('data-glass', 'on');
  await expect
    .poll(async () => (await readLoops()).includes('running'))
    .toBe(false);
});
