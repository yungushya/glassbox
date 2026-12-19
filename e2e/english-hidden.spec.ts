import { expect, type Page, test } from '@playwright/test';

import { findCyrillicOutsideJournal } from './helpers/english';
import { findEntryPath } from './helpers/glass';
import { revealAll } from './helpers/revealAll';

const openEn = async (page: Page, path: string) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  await revealAll(page);
};

test('journal entry page in english keeps the journal original and says so', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en/ai-workflow');
  await revealAll(page);

  const href = await page
    .locator('a[href^="/en/ai-workflow/entries/"]')
    .first()
    .getAttribute('href');

  expect(href).toBeTruthy();

  await page.goto(href ?? '');
  await revealAll(page);

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('[data-journal-original]').first()).toBeVisible();
  await expect(page.locator('[data-journal-note]').first()).toContainText(
    'original language'
  );
  expect(await findCyrillicOutsideJournal(page)).toEqual([]);

  const ruPath = href?.replace(/^\/en/, '') ?? '';

  await expect(
    page.getByRole('link', { name: 'Switch to Russian' })
  ).toHaveAttribute('href', ruPath);
});

test('russian entry link and english entry link point to the same entry', async ({
  page
}) => {
  const ruHref = await findEntryPath(page);

  await page.goto(`/en${ruHref}`);

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('workflow page in english marks journal blocks and shows the note', async ({
  page
}) => {
  await openEn(page, '/en/ai-workflow');

  await expect(page.locator('[data-journal-original]').first()).toBeAttached();
  await expect(page.locator('[data-journal-note]').first()).toBeAttached();
  await expect(page.locator('[data-stat-period]')).toContainText('MSK');
  await expect(page.locator('[data-stat-period]')).toContainText(
    'Days with commits'
  );
});
