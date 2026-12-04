import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { enableGlass, openPage, WORKFLOW_PATH } from './helpers/glass';

const commits = JSON.parse(
  readFileSync(path.join(process.cwd(), 'src/data/commits.json'), 'utf8')
) as { hash: string }[];

const FULL = '[data-timeline="full"]';
const COMPACT = '[data-timeline="compact"]';

test('timeline draws one marker per commit with day counts', async ({
  page
}) => {
  await openPage(page, WORKFLOW_PATH);

  await expect(page.locator(`${FULL} [data-commit]`)).toHaveCount(
    commits.length
  );

  const total = await page
    .locator(`${FULL} [data-timeline-day]`)
    .evaluateAll((days) =>
      days.reduce(
        (sum, day) => sum + Number(day.getAttribute('data-timeline-count')),
        0
      )
    );

  expect(total).toBe(commits.length);
});

test('timeline shows details on hover and by keyboard', async ({ page }) => {
  await openPage(page, WORKFLOW_PATH);

  const details = page.locator(`${FULL} [data-timeline-details]`);
  const first = page.locator(`${FULL} [data-commit]`).first();

  await first.scrollIntoViewIfNeeded();
  await first.hover();
  await expect(details).toContainText('МСК');
  await expect(details).toContainText('Тип');
  await page.mouse.move(0, 0);

  await first.focus();
  await expect(details).toContainText('МСК');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator(`${FULL} [data-commit]:focus`)).not.toHaveAttribute(
    'data-commit',
    (await first.getAttribute('data-commit')) ?? ''
  );
  await page.keyboard.press('End');
  await expect(page.locator(`${FULL} [data-commit]:focus`)).toHaveAttribute(
    'data-commit',
    commits[commits.length - 1]?.hash ?? ''
  );
});

test('timeline data table opens by button and has only MSK dates', async ({
  page
}) => {
  await openPage(page, WORKFLOW_PATH);

  const toggle = page.getByRole('button', { name: 'Показать данные' });

  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(`${FULL} tbody tr`)).toHaveCount(commits.length);
  await expect(page.locator(`${FULL} tbody tr`).first()).toContainText('МСК');
});

test('stats show the commit period and active days', async ({ page }) => {
  await openPage(page, WORKFLOW_PATH);

  const period = page.locator('[data-stat="time"] [data-stat-period]');

  await expect(period).toContainText('Период коммитов');
  await expect(period).toContainText('МСК');
  await expect(period).toContainText('Дней с коммитами');
});

test('landing shows the compact timeline', async ({ page }) => {
  await openPage(page, '/');

  await expect(page.locator(COMPACT)).toBeVisible();
  await expect(page.locator(`${COMPACT} [data-commit]`)).toHaveCount(
    commits.length
  );
});

for (const width of [375, 480, 540, 768, 1100, 1440, 1920]) {
  for (const route of ['/', WORKFLOW_PATH]) {
    test(`timeline scrolls only inside its frame at ${width}px on ${route}`, async ({
      page
    }) => {
      await openPage(page, route, width);

      const selector = route === '/' ? COMPACT : FULL;
      const scroller = page.locator(`${selector} [data-timeline-scroll]`);
      const info = await scroller.evaluate((element) => {
        const box = element.getBoundingClientRect();

        return {
          right: box.right,
          left: box.left,
          client: document.documentElement.clientWidth
        };
      });

      expect(info.left).toBeGreaterThanOrEqual(0);
      expect(info.right).toBeLessThanOrEqual(info.client);

      const size = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth
      }));

      expect(size.doc).toBeLessThanOrEqual(size.client);
    });
  }
}

for (const route of ['/', WORKFLOW_PATH]) {
  for (const width of [375, 1440]) {
    test(`glass frames stay inside the page with the timeline at ${width}px on ${route}`, async ({
      page
    }) => {
      await openPage(page, route, width);
      await enableGlass(page);

      const result = await page.evaluate(() => {
        const footer = document.querySelector('footer');
        const footerTop = footer?.getBoundingClientRect().top ?? Infinity;

        return [...document.querySelectorAll('[data-glass-frame]')].map(
          (frame) => frame.getBoundingClientRect().bottom <= footerTop + 1
        );
      });

      expect(result.every(Boolean)).toBe(true);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth
        )
      ).toBe(true);
    });
  }
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`workflow timeline with open data has no axe violations in ${colorScheme} theme`, async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme });
    await openPage(page, WORKFLOW_PATH);
    await page.getByRole('button', { name: 'Показать данные' }).click();

    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
}
