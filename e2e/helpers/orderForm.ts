import { expect, type Page } from '@playwright/test';

import { revealAll } from './revealAll';

export const FORM_PATH = '/orders/form';

export const openOrderForm = async (page: Page, path = FORM_PATH) => {
  await page.goto(path);
  await revealAll(page);
};

export const chooseTopic = async (
  page: Page,
  topic: string,
  label = 'Тип задачи'
) => {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: topic }).click();
};

export const readFormHeight = (page: Page) =>
  page.evaluate(
    () => document.querySelector('form')?.getBoundingClientRect().height ?? 0
  );

export const sampleFormHeights = (page: Page, durationMs: number) =>
  page.evaluate(
    (duration) =>
      new Promise<number[]>((resolve) => {
        const heights: number[] = [];
        const startedAt = performance.now();
        const tick = () => {
          heights.push(
            document.querySelector('form')?.getBoundingClientRect().height ?? 0
          );

          if (performance.now() - startedAt < duration) {
            requestAnimationFrame(tick);

            return;
          }

          resolve(heights);
        };

        requestAnimationFrame(tick);
      }),
    durationMs
  );

export const hasNoHorizontalScroll = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth
  );

export const readAccentColor = (scope: ReturnType<Page['locator']>) =>
  scope.evaluate((element) => {
    const probe = document.createElement('span');

    probe.style.color = 'var(--color-accent)';
    (element.parentElement ?? element).append(probe);

    const color = getComputedStyle(probe).color;

    probe.remove();

    return color;
  });

export const expectBorderColor = async (
  locator: ReturnType<Page['locator']>,
  color: string
) => {
  await expect
    .poll(() => locator.evaluate((el) => getComputedStyle(el).borderTopColor))
    .toBe(color);
};
