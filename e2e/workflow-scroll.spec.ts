import { expect, type Page, test } from '@playwright/test';

import { revealAll } from './helpers/revealAll';

const WORKFLOW_PATH = '/ai-workflow';
const TOLERANCE_PX = 48;
const SAMPLE_MS = 50;
const SAMPLE_COUNT = 50;

const jump = (page: Page, top: number | 'bottom') =>
  page.evaluate((value) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;

    window.scrollTo({
      top: value === 'bottom' ? max : value,
      behavior: 'instant'
    });
  }, top);

const sampleScroll = (page: Page) =>
  page.evaluate(
    ({ count, step }) =>
      new Promise<number[]>((resolve) => {
        const samples: number[] = [];
        const timer = window.setInterval(() => {
          samples.push(window.scrollY);

          if (samples.length >= count) {
            window.clearInterval(timer);
            resolve(samples);
          }
        }, step);
      }),
    { count: SAMPLE_COUNT, step: SAMPLE_MS }
  );

const checkRoundTrip = async (page: Page) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const link = page.locator('[data-key-prompt] a').first();

  await link.evaluate((node) =>
    node.scrollIntoView({ block: 'center', behavior: 'instant' })
  );
  await page.waitForTimeout(500);

  const origin = await page.evaluate(() => window.scrollY);

  expect(origin).toBeGreaterThan(300);

  const href = (await link.getAttribute('href')) ?? '';

  await link.click();
  await page.waitForURL(`**${href}`);

  const forward = await sampleScroll(page);

  expect(forward.every((value) => value === 0)).toBe(true);

  await revealAll(page);
  await jump(page, 'bottom');
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(300);

  await page.goBack();
  await page.waitForURL(`**${WORKFLOW_PATH}`);

  const back = await sampleScroll(page);
  const settled = back.slice(-10);

  expect(back.every((value) => value <= origin + TOLERANCE_PX)).toBe(true);
  expect(
    settled.every((value) => Math.abs(value - origin) <= TOLERANCE_PX)
  ).toBe(true);
  expect(Math.max(...settled) - Math.min(...settled)).toBeLessThanOrEqual(2);
};

test.describe('desktop with smooth scroll', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('back restores the position and forward opens at the top', async ({
    page
  }) => {
    await checkRoundTrip(page);
  });
});

test.describe('reduced motion without smooth scroll', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('back restores the position and forward opens at the top', async ({
    page
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await checkRoundTrip(page);
  });
});

test.describe('narrow touch screen', () => {
  test.use({
    viewport: { width: 375, height: 800 },
    hasTouch: true,
    isMobile: true
  });

  test('back restores the position and forward opens at the top', async ({
    page
  }) => {
    await checkRoundTrip(page);
  });
});
