import { expect, type Page, test } from '@playwright/test';

import { SCAN_SPEED_PX_PER_S } from '../src/modules/glass/constants/scan';
import {
  CARDS_PX,
  DESKTOP_MIN_PX,
  glassToggle,
  measureOverlaps,
  waitScanDone
} from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';

const PATHS = [
  '/',
  '/design',
  '/orders',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  '/ai-workflow',
  '/stack'
] as const;

const open = async (page: Page, path: string, width = CARDS_PX) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(path);
  await revealAll(page);
};

test.describe('toggle button', () => {
  test('is a pressed button next to the theme button', async ({ page }) => {
    await open(page, '/');

    const toggle = glassToggle(page);

    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toHaveAttribute('data-icon-button', '');

    const isNextToTheme = await page.evaluate(() => {
      const buttons = Array.from(
        document.querySelectorAll('[data-site-header] [data-icon-button]')
      );
      const theme = buttons.findIndex((button) =>
        /тем/i.test(button.getAttribute('aria-label') ?? '')
      );
      const glass = buttons.findIndex((button) =>
        button.hasAttribute('aria-pressed')
      );

      return theme >= 0 && Math.abs(theme - glass) === 1;
    });

    expect(isNextToTheme).toBe(true);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  test('has a visible focus ring and works from the keyboard', async ({
    page
  }) => {
    await open(page, '/');

    const toggle = glassToggle(page);

    await toggle.focus();
    await expect(toggle).toBeFocused();

    const outline = await toggle.evaluate(
      (element) => getComputedStyle(element).outlineStyle
    );

    expect(outline).not.toBe('none');

    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  for (const width of [320, 375, 768, 1100, 1920]) {
    test(`stays visible and round at ${width}px`, async ({ page }) => {
      await open(page, '/', width);

      const box = await glassToggle(page).boundingBox();

      expect(box).not.toBeNull();
      expect(
        Math.abs((box?.width ?? 0) - (box?.height ?? 1))
      ).toBeLessThanOrEqual(1);
      expect((box?.x ?? -1) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
      expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
    });
  }
});

test.describe('scan', () => {
  test('annotations appear one by one behind the line', async ({ page }) => {
    await open(page, '/orders/dashboard');
    await glassToggle(page).click();

    const result = await page.evaluate(
      () =>
        new Promise<{
          counts: number[];
          violations: number;
          total: number;
        }>((resolve) => {
          const counts: number[] = [];
          let violations = 0;
          const total = document.querySelectorAll('[data-xray-id]').length;
          const startedAt = performance.now();

          const tick = () => {
            const line = document.querySelector('[data-glass-scan-line]');
            const frames = Array.from(
              document.querySelectorAll<HTMLElement>('[data-glass-content]')
            );

            counts.push(frames.length);

            if (line) {
              const lineY =
                line.getBoundingClientRect().top + window.scrollY + 3;

              for (const frame of frames) {
                const bottom =
                  parseFloat(frame.style.top) + parseFloat(frame.style.height);

                if (bottom > lineY) violations += 1;
              }
            }

            const isDone = counts.length > 5 && !line;

            if (isDone || performance.now() - startedAt > 40_000)
              resolve({ counts, violations, total });
            else requestAnimationFrame(tick);
          };

          requestAnimationFrame(tick);
        })
    );

    expect(result.total).toBeGreaterThan(1);
    expect(result.violations).toBe(0);
    expect(
      result.counts.some((count) => count > 0 && count < result.total)
    ).toBe(true);
    expect(result.counts).toEqual([...result.counts].sort((a, b) => a - b));
    expect(result.counts.at(-1)).toBe(result.total);
  });

  test('notes follow the line too', async ({ page }) => {
    await open(page, '/orders/dashboard');
    await glassToggle(page).click();

    await expect
      .poll(() =>
        page.evaluate(() => {
          const visible = document.querySelectorAll(
            'article[data-glass-note][data-visible="true"]'
          ).length;
          const all = document.querySelectorAll('article[data-glass-note]');

          return visible > 0 && visible < all.length;
        })
      )
      .toBe(true);

    await waitScanDone(page);
    await expect(
      page.locator('article[data-glass-note][data-visible="false"]')
    ).toHaveCount(0);
  });

  for (const path of ['/', '/orders/table']) {
    test(`speed is constant on ${path}`, async ({ page }) => {
      await open(page, path);

      const startedAt = Date.now();

      await glassToggle(page).click();
      await waitScanDone(page);

      const seconds = (Date.now() - startedAt) / 1000;
      const extent = await page.evaluate(() => {
        const frames = Array.from(
          document.querySelectorAll<HTMLElement>('[data-glass-content]')
        );
        const tops = frames.map((frame) => parseFloat(frame.style.top));
        const bottoms = frames.map(
          (frame) =>
            parseFloat(frame.style.top) + parseFloat(frame.style.height)
        );

        return Math.max(...bottoms) - Math.min(...tops);
      });
      const expected = extent / SCAN_SPEED_PX_PER_S;

      expect(seconds).toBeGreaterThan(expected * 0.7);
      expect(seconds).toBeLessThan(expected * 1.4 + 1.5);
    });
  }

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('is instant and shows every annotation', async ({ page }) => {
      await open(page, '/');
      await glassToggle(page).click();
      await expect(page.locator('[data-glass-frame]')).toHaveCount(
        await page.locator('[data-xray-id]').count(),
        { timeout: 1500 }
      );
      await expect(page.locator('[data-glass-scan-line]')).toHaveCount(0);
    });

    test('turns off instantly', async ({ page }) => {
      await open(page, '/');
      await glassToggle(page).click();
      await glassToggle(page).click();
      await expect(page.locator('[data-glass-layer]')).toHaveCount(0, {
        timeout: 500
      });
    });
  });
});

test.describe('dimmed content is unavailable', () => {
  test('pointer, selection and focus skip it', async ({ page }) => {
    await open(page, '/');
    await glassToggle(page).click();
    await waitScanDone(page);

    const target = await page.evaluate(() => {
      const element = Array.from(
        document.querySelectorAll<HTMLElement>('main p, main h2, main li')
      ).find(
        (item) => item.closest('[data-glass-inert]') && item.textContent?.trim()
      );

      if (!element) return null;

      element.scrollIntoView({ block: 'center', behavior: 'instant' });

      const rect = element.getBoundingClientRect();

      return {
        x: rect.left + 20,
        y: rect.top + rect.height / 2,
        text: (element.textContent ?? '').trim().slice(0, 12)
      };
    });

    if (target) {
      await page.mouse.click(target.x, target.y, { clickCount: 3 });
      expect(
        (await page.evaluate(() => window.getSelection()?.toString())) ?? ''
      ).not.toContain(target.text);
    }

    expect(
      await page.evaluate(
        () => document.querySelectorAll('[data-glass-inert][inert]').length
      )
    ).toBeGreaterThan(0);

    const blockPoint = await page.evaluate(() => {
      const element = document.querySelector<HTMLElement>(
        '[data-xray-id] p, [data-xray-id] h1'
      );

      element?.scrollIntoView({ block: 'center', behavior: 'instant' });

      const rect = element?.getBoundingClientRect();

      return rect ? { x: rect.left + 10, y: rect.top + rect.height / 2 } : null;
    });

    expect(blockPoint).not.toBeNull();
    await page.mouse.click(blockPoint?.x ?? 0, blockPoint?.y ?? 0, {
      clickCount: 3
    });
    expect(
      (await page.evaluate(() => window.getSelection()?.toString())) ?? ''
    ).not.toBe('');

    for (let i = 0; i < 30; i += 1) {
      await page.keyboard.press('Tab');
      expect(
        await page.evaluate(
          () => !!document.activeElement?.closest('[data-glass-inert]')
        )
      ).toBe(false);
    }
  });

  test('card, theme and glass buttons keep working', async ({ page }) => {
    await open(page, '/');
    await glassToggle(page).click();
    await waitScanDone(page);

    const chevron = page
      .locator('article[data-glass-note] [aria-controls]')
      .first();

    await expect(chevron).toHaveAttribute('aria-expanded', 'true');
    await chevron.click();
    await expect(chevron).toHaveAttribute('aria-expanded', 'false');

    const isDark = () =>
      page.evaluate(() => document.documentElement.classList.contains('dark'));
    const before = await isDark();

    await page
      .locator('[data-site-header]')
      .getByRole('button', { name: /тем/i })
      .click();
    await expect.poll(isDark).toBe(!before);

    await glassToggle(page).click();
    await expect(page.locator('[data-glass-layer]')).toHaveCount(0);
    await expect(page.locator('[data-glass-inert]')).toHaveCount(0);
  });
});

test.describe('exit', () => {
  test('fades out and removes the layers after the animation', async ({
    page
  }) => {
    await open(page, '/');
    await glassToggle(page).click();
    await waitScanDone(page);
    const animationName = await glassToggle(page).evaluate(
      (button) =>
        new Promise<string>((resolve) => {
          if (button instanceof HTMLElement) button.click();
          requestAnimationFrame(() =>
            resolve(
              getComputedStyle(
                document.querySelector('[data-glass-layer][data-leaving]') ??
                  document.body
              ).animationName
            )
          );
        })
    );

    expect(animationName).toContain('glass-out');
    expect(
      await page.evaluate(
        () => document.querySelectorAll('[inert][data-glass-inert]').length
      )
    ).toBe(0);

    await expect(page.locator('[data-glass-layer]')).toHaveCount(0, {
      timeout: 3000
    });
    await expect(page.locator('[data-glass-dim]')).toHaveCount(0);
    await expect(page.locator('[data-glass-scan-line]')).toHaveCount(0);
  });

  test('turning on again while fading keeps a consistent state', async ({
    page
  }) => {
    await open(page, '/');
    await glassToggle(page).click();
    await waitScanDone(page);
    await glassToggle(page).click();
    await glassToggle(page).click();

    await expect(glassToggle(page)).toHaveAttribute('aria-pressed', 'true');
    await waitScanDone(page);
    await expect(page.locator('[data-glass-layer][data-leaving]')).toHaveCount(
      0
    );
    await expect(page.locator('html')).toHaveAttribute('data-glass', 'on');
    await expect(page.locator('[data-glass-frame]')).toHaveCount(
      await page.locator('[data-xray-id]').count()
    );
  });
});

test.describe('icon buttons', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const path of PATHS) {
    test(`are square from 320 to 1920 on ${path}`, async ({ page }) => {
      await open(page, path, CARDS_PX);
      await glassToggle(page).click();
      await expect(page.locator('[data-glass-layer]')).toBeAttached();

      for (const width of [
        320,
        375,
        540,
        768,
        1100,
        1440,
        1920,
        DESKTOP_MIN_PX - 1,
        DESKTOP_MIN_PX,
        CARDS_PX
      ]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(250);

        const bad = await page.evaluate(() =>
          Array.from(document.querySelectorAll('[data-icon-button]'))
            .map((element) => element.getBoundingClientRect())
            .filter(
              (rect) => rect.width > 0 && Math.abs(rect.width - rect.height) > 1
            )
            .map((rect) => `${rect.width}x${rect.height}`)
        );

        expect(bad, `${width}px`).toEqual([]);
      }
    });
  }
});

test.describe('text link button', () => {
  test.use({ reducedMotion: 'reduce' });

  test('keeps its size on hover and has padding', async ({ page }) => {
    await open(page, '/');
    await glassToggle(page).click();
    await waitScanDone(page);

    const link = page
      .locator('article[data-glass-note] button')
      .filter({ hasText: /Показать (полностью|все)/ })
      .first();

    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();

    const before = await link.boundingBox();
    const style = await link.evaluate((element) => {
      const css = getComputedStyle(element);

      return {
        left: parseFloat(css.paddingLeft),
        right: parseFloat(css.paddingRight),
        underline: css.textDecorationLine
      };
    });

    await link.hover();
    await page.waitForTimeout(400);

    const after = await link.boundingBox();

    expect(after?.width).toBeCloseTo(before?.width ?? 0, 0);
    expect(after?.height).toBeCloseTo(before?.height ?? 0, 0);
    expect(after?.x).toBeCloseTo(before?.x ?? 0, 0);
    expect(after?.y).toBeCloseTo(before?.y ?? 0, 0);
    expect(before?.height ?? 0).toBeGreaterThanOrEqual(24);
    expect(style.left).toBeGreaterThanOrEqual(4);
    expect(style.right).toBeGreaterThanOrEqual(4);
    expect(style.underline).toContain('underline');
  });
});

const THRESHOLD_WIDTHS = [
  375,
  480,
  540,
  768,
  1100,
  1280,
  1440,
  1920,
  DESKTOP_MIN_PX - 1,
  DESKTOP_MIN_PX,
  2400,
  2560
];
const LAYOUT_PATHS = ['/', '/orders/table', '/ai-workflow', '/design'];

test.describe('layout around the threshold', () => {
  test.use({ reducedMotion: 'reduce' });
  test.setTimeout(240_000);

  for (const prefix of ['', '/en']) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`no overlaps or horizontal scroll ${prefix || 'ru'} ${colorScheme}`, async ({
        page
      }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });

        for (const path of LAYOUT_PATHS) {
          await open(
            page,
            `${prefix}${path === '/' && prefix ? '' : path}`,
            CARDS_PX
          );
          await glassToggle(page).click();
          await expect(page.locator('[data-glass-layer]')).toBeAttached();

          for (const width of THRESHOLD_WIDTHS) {
            await page.setViewportSize({ width, height: 900 });
            await page.waitForTimeout(350);
            await page.evaluate(() => window.scrollTo(0, 0));

            const result = await measureOverlaps(page);
            const label = `${prefix}${path} ${width}px`;

            expect(result.hasHorizontalScroll, label).toBe(false);
            expect(result.cardHits, label).toBe(0);
            expect(result.leaderHits, label).toBe(0);

            if (width >= DESKTOP_MIN_PX) {
              expect(result.cards, label).toBeGreaterThan(0);
            } else {
              expect(result.cards, label).toBe(0);
            }
          }
        }
      });
    }
  }
});
