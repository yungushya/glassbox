import { expect, type Page, test } from '@playwright/test';

import {
  enableGlass,
  findEntryPath,
  openPage,
  WORKFLOW_PATH
} from './helpers/glass';

const ISO_PATTERN = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

const readAllText = (page: Page) =>
  page.evaluate(() => {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );
    const chunks: string[] = [];

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const tag = node.parentElement?.tagName;

      if (tag !== 'SCRIPT' && tag !== 'STYLE')
        chunks.push(node.textContent ?? '');
    }

    return chunks.join(' ');
  });

const expectNoIso = async (page: Page) => {
  expect(await readAllText(page)).not.toMatch(ISO_PATTERN);
};

test('pages show no raw ISO 8601 strings', async ({ page }) => {
  for (const path of ['/', '/stack', WORKFLOW_PATH]) {
    await openPage(page, path);
    await expectNoIso(page);
  }

  const entryPath = await findEntryPath(page);

  await openPage(page, entryPath);
  await expectNoIso(page);
  await expect(page.locator('main')).toContainText('МСК');
});

test('glass cards show Moscow time without ISO strings', async ({ page }) => {
  await openPage(page, WORKFLOW_PATH);
  await enableGlass(page);
  await expectNoIso(page);

  const notes = page.locator('article[id^="glass-note-"]');

  await expect(notes.first()).toBeVisible({ timeout: 15_000 });

  const cards = await notes.allTextContents();

  expect(cards.some((text) => text.includes('МСК'))).toBe(true);
});
