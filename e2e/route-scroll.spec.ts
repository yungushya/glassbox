import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const SETTLE_MS = 3_000;
const SAMPLE_MS = 100;

const scrollToBottom = async (page: Page, minScroll = 500) => {
  await page.evaluate(() =>
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'instant'
    })
  );
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(minScroll);
};

const collectScrollAfter = (page: Page) =>
  page.evaluate(
    ({ duration, step }) =>
      new Promise<number[]>((resolve) => {
        const samples = [window.scrollY];
        const timer = window.setInterval(() => {
          samples.push(window.scrollY);

          if (samples.length * step >= duration) {
            window.clearInterval(timer);
            resolve(samples);
          }
        }, step);
      }),
    { duration: SETTLE_MS, step: SAMPLE_MS }
  );

const goThroughLink = async (page: Page, name: string, url: RegExp) => {
  await page
    .locator('footer')
    .getByRole('link', { name })
    .dispatchEvent('click');
  await page.waitForURL(url);
};

const checkBothDirections = async (page: Page) => {
  await page.goto('/');
  await revealAll(page);
  await scrollToBottom(page);

  await goThroughLink(page, 'Заказы', /\/orders$/);
  expect((await collectScrollAfter(page)).every((value) => value === 0)).toBe(
    true
  );

  await revealAll(page);
  await scrollToBottom(page, 100);

  await page
    .locator('[data-site-header]')
    .getByRole('link', { name: 'Glassbox, на главную' })
    .dispatchEvent('click');
  await page.waitForURL(/\/$/);
  expect((await collectScrollAfter(page)).every((value) => value === 0)).toBe(
    true
  );
};

test.describe('desktop with smooth scroll', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('a new route opens at the top and stays there', async ({ page }) => {
    await checkBothDirections(page);
  });
});

test.describe('narrow touch screen', () => {
  test.use({
    viewport: { width: 375, height: 800 },
    hasTouch: true,
    isMobile: true
  });

  test('a new route opens at the top with a visible header', async ({
    page
  }) => {
    await checkBothDirections(page);
    await expect(page.locator('[data-site-header]')).toHaveAttribute(
      'data-hidden',
      'false'
    );
  });
});

test.describe('reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('a new route opens at the top without animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await checkBothDirections(page);
  });
});
