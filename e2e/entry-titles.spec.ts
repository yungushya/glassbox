import { expect, type Page, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { ROUTES } from '../src/constants/routes';
import { replaceIsoDates } from '../src/lib/formatDateTime';
import { MAX_TITLE_LENGTH } from '../src/modules/glass/constants/title';
import { enableGlass, openPage } from './helpers/glass';
import { CARDS_PX } from './helpers/glassPolish';

const ENTRY_WIDTHS = [320, 375, 1440, 2560] as const;
const CARD_WIDTHS = [CARDS_PX, 2560] as const;
const MAX_LINES = 2;
const NOTE_WAIT_MS = 5000;
const OVERHANG_RATIO = 0.25;
const NOTE_TITLE_SELECTOR = 'article[id^="glass-note-"] h2';
const PAGES = [
  ROUTES.home,
  ROUTES.design,
  ROUTES.orderForm,
  ROUTES.orderTable,
  ROUTES.orderDashboard,
  ROUTES.workflow,
  ROUTES.stack
] as const;

interface IJournalFile {
  id: string;
  title: string;
  shortTitle?: string;
}

const readJournal = () => {
  const dir = path.join(process.cwd(), 'worklog');

  return readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map(
      (name) =>
        JSON.parse(readFileSync(path.join(dir, name), 'utf8')) as IJournalFile
    );
};

const displayTitle = (entry: IJournalFile) => entry.shortTitle ?? entry.title;

interface ITitleReport {
  lines: number;
  overflow: boolean;
  clamp: string;
  textOverflow: string;
  text: string;
}

const measure = (page: Page, selector: string, known?: string[]) =>
  page.locator(selector).evaluateAll(
    (elements, options): ITitleReport[] =>
      elements
        .filter(
          (element) =>
            !options.known ||
            options.known.includes(element.textContent?.trim() ?? '')
        )
        .map((element) => {
          const style = getComputedStyle(element);

          return {
            lines: Math.round(
              element.getBoundingClientRect().height /
                parseFloat(style.lineHeight)
            ),
            overflow:
              element.scrollHeight >
              element.clientHeight +
                parseFloat(style.fontSize) * options.overhang,
            clamp: style.webkitLineClamp,
            textOverflow: style.textOverflow,
            text: element.textContent ?? ''
          };
        }),
    { known, overhang: OVERHANG_RATIO }
  );

const expectUntruncated = (reports: ITitleReport[]) => {
  for (const report of reports) {
    expect(report.lines, report.text).toBeLessThanOrEqual(MAX_LINES);
    expect(report.overflow, report.text).toBe(false);
    expect(report.clamp, report.text).toBe('none');
    expect(report.textOverflow, report.text).not.toBe('ellipsis');
  }
};

test('displayed journal titles stay within the length limit', () => {
  for (const entry of readJournal()) {
    expect(displayTitle(entry).length).toBeLessThanOrEqual(MAX_TITLE_LENGTH);
  }
});

for (const width of ENTRY_WIDTHS) {
  test(`every entry page title fits two lines at ${width}px`, async ({
    page
  }) => {
    test.setTimeout(180_000);

    for (const entry of readJournal()) {
      await openPage(page, `${ROUTES.workflowEntries}/${entry.id}`, width);

      const reports = await measure(page, 'h1');

      expectUntruncated(reports);
      expect(reports[0]?.text).toBe(replaceIsoDates(displayTitle(entry)));
    }
  });
}

for (const width of CARD_WIDTHS) {
  test(`glass cards titles fit two lines at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000);

    let total = 0;

    for (const route of PAGES) {
      await openPage(page, route, width);
      await enableGlass(page);

      await page
        .locator(NOTE_TITLE_SELECTOR)
        .first()
        .waitFor({ timeout: NOTE_WAIT_MS })
        .catch(() => undefined);

      const reports = await measure(page, NOTE_TITLE_SELECTOR);

      expectUntruncated(reports);
      total += reports.length;
    }

    expect(total).toBeGreaterThan(0);
  });

  test(`entry lists titles fit two lines at ${width}px`, async ({ page }) => {
    await openPage(page, ROUTES.workflow, width);

    const reports = await measure(
      page,
      '[data-journal-original]',
      readJournal().map(displayTitle)
    );

    expect(reports.length).toBeGreaterThan(0);
    expectUntruncated(reports);
  });
}
