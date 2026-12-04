import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { replaceIsoDates } from '../src/lib/formatDateTime';
import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';

const WORKFLOW_PATH = '/ai-workflow';
const STACK_PATH = '/stack';
const SCAN_TIMEOUT_MS = 15_000;
const WIDTHS = [375, 480, 540, 768, 1100, 1440, 1920] as const;
const HEADER_WIDTHS = [768, 1100, 1440] as const;

const readManifest = () =>
  JSON.parse(
    readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')
  ) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };

const toNumber = (text: string) => Number(text.replace(/\D/g, ''));

interface IJournalFile {
  id: string;
  stage: number;
  prompts: string[];
  tools?: string[];
  aiMistakes?: string[];
  ownerFixes?: string[];
  author: string;
  review: string;
}

const readJournal = () => {
  const dir = path.join(process.cwd(), 'worklog');

  return readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map(
      (name) =>
        JSON.parse(readFileSync(path.join(dir, name), 'utf8')) as IJournalFile
    );
};

const FIRST_ENTRY_ID = readJournal()[0]?.id ?? '';
const ENTRY_PATH = `/ai-workflow/entries/${FIRST_ENTRY_ID}`;

const enableGlass = async (page: Page) => {
  await page
    .getByRole('button', { name: 'Glass mode', exact: true })
    .first()
    .click();
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            document.querySelectorAll('[data-glass-frame]').length ===
            document.querySelectorAll('[data-xray-id]').length
        ),
      { timeout: SCAN_TIMEOUT_MS }
    )
    .toBe(true);
  await settleAnimations(page);
};

const readHeadingLevels = (page: Page) =>
  page
    .locator('main h1, main h2, main h3, main h4')
    .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))));

test('header links lead to the workflow and stack pages', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const nav = page.getByRole('navigation', { name: 'Основная навигация' });

  await nav.getByRole('link', { name: 'AI Workflow' }).click();
  await expect(page).toHaveURL(WORKFLOW_PATH);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'AI Workflow'
  );

  await nav.getByRole('link', { name: 'Стек' }).click();
  await expect(page).toHaveURL(STACK_PATH);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Стек');
});

test('footer navigation reaches both pages on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');

  const footer = page.getByRole('navigation', { name: 'Навигация в подвале' });

  await expect(footer.getByRole('link', { name: 'AI Workflow' })).toBeVisible();
  await expect(footer.getByRole('link', { name: 'Стек' })).toBeVisible();
});

for (const width of HEADER_WIDTHS) {
  test(`header keeps one row without overlap at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');

    const metrics = await page.evaluate(() => {
      const header = document.querySelector('[data-site-header]');
      const links = [
        ...document.querySelectorAll('[data-site-header] nav a')
      ].filter((link) => link.getClientRects().length > 0);
      const brand = document.querySelector('[data-site-header] a');
      const tops = links.map((link) => link.getBoundingClientRect().top);
      const lefts = links.map((link) => link.getBoundingClientRect().left);
      const rights = links.map((link) => link.getBoundingClientRect().right);
      const switchRect = document
        .querySelector('[data-site-header] [aria-pressed]')
        ?.getBoundingClientRect();

      return {
        headerScroll: header?.scrollWidth ?? 0,
        headerClient: header?.clientWidth ?? 0,
        headerHeight: header?.getBoundingClientRect().height ?? 0,
        linkCount: links.length,
        tops,
        firstLeft: Math.min(...lefts),
        lastRight: Math.max(...rights),
        brandRight: brand?.getBoundingClientRect().right ?? 0,
        switchLeft: switchRect?.left ?? 0
      };
    });

    expect(metrics.linkCount).toBeGreaterThanOrEqual(width >= 1024 ? 5 : 3);
    expect(metrics.headerScroll).toBeLessThanOrEqual(metrics.headerClient);
    expect(new Set(metrics.tops.map((top) => Math.round(top))).size).toBe(1);
    expect(metrics.firstLeft).toBeGreaterThanOrEqual(metrics.brandRight);
    expect(metrics.lastRight).toBeLessThanOrEqual(metrics.switchLeft);
  });
}

test('stack page headings go h1, h2 sections, h3 area cards', async ({
  page
}) => {
  await page.goto(STACK_PATH);
  await revealAll(page);

  const levels = await readHeadingLevels(page);

  expect(levels[0]).toBe(1);
  expect(levels.filter((level) => level === 1)).toHaveLength(1);
  levels.slice(1).forEach((level, index) => {
    expect(level).toBeLessThanOrEqual((levels[index] ?? 0) + 1);
  });

  const areaLevels = await page
    .locator('[data-stack-area] h1, [data-stack-area] h2, [data-stack-area] h3')
    .evaluateAll((nodes) => nodes.map((node) => node.tagName));

  expect(areaLevels.length).toBeGreaterThan(0);
  expect(new Set(areaLevels)).toEqual(new Set(['H3']));
});

test('workflow page has ordered headings and all sections', async ({
  page
}) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const levels = await readHeadingLevels(page);

  expect(levels[0]).toBe(1);
  expect(levels.filter((level) => level === 1)).toHaveLength(1);
  levels.slice(1).forEach((level, index) => {
    expect(level).toBeLessThanOrEqual((levels[index] ?? 0) + 1);
  });

  expect(await page.locator('main section').count()).toBeGreaterThanOrEqual(5);
  await expect(page.getByRole('list').first()).toBeVisible();
});

test('workflow numbers come from the journal and match the stage table', async ({
  page
}) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const dir = path.join(process.cwd(), 'worklog');
  const files = readdirSync(dir).filter((name) => name.endsWith('.json'));
  const entries = files.map(
    (name) =>
      JSON.parse(readFileSync(path.join(dir, name), 'utf8')) as {
        aiMistakes?: string[];
        ownerFixes?: string[];
        checks?: string[];
      }
  );
  const count = (
    pick: (entry: (typeof entries)[number]) => unknown[] | undefined
  ) => entries.reduce((total, entry) => total + (pick(entry)?.length ?? 0), 0);

  const readStat = async (key: string) =>
    toNumber(await page.locator(`[data-stat="${key}"] dd`).innerText());

  expect(await readStat('entries')).toBe(files.length);
  expect(await readStat('aiMistakes')).toBe(count((entry) => entry.aiMistakes));
  expect(await readStat('ownerFixes')).toBe(count((entry) => entry.ownerFixes));
  expect(await readStat('checks')).toBe(count((entry) => entry.checks));

  const table = page.locator('[data-stage-table]');
  const column = async (index: number) =>
    (await table.locator(`tbody tr td:nth-child(${index})`).allInnerTexts())
      .map(toNumber)
      .reduce((total, value) => total + value, 0);

  expect(await column(2)).toBe(await readStat('entries'));
  expect(await column(4)).toBe(await readStat('aiMistakes'));
  expect(await column(5)).toBe(await readStat('ownerFixes'));
  expect(await column(6)).toBe(await readStat('checks'));
});

test('workflow stage table is a semantic table', async ({ page }) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const table = page.locator('[data-stage-table]');

  await expect(table.locator('caption')).toHaveCount(1);
  await expect(table.getByRole('columnheader')).toHaveCount(6);
  expect(await table.getByRole('rowheader').count()).toBeGreaterThan(0);
});

test('stack table lists versions from package.json', async ({ page }) => {
  await page.goto(STACK_PATH);
  await revealAll(page);

  const manifest = readManifest();
  const all = { ...manifest.dependencies, ...manifest.devDependencies };
  const clean = (range: string | undefined) =>
    (range ?? '').replace(/^[\^~]/, '');

  const table = page.locator('[data-stack-table]');

  await expect(table.getByRole('columnheader')).toHaveCount(4);
  expect(await table.locator('[data-stack-row]').count()).toBeGreaterThan(10);

  for (const [id, pkg] of [
    ['next', 'next'],
    ['react', 'react'],
    ['zod', 'zod'],
    ['recharts', 'recharts']
  ] as const) {
    await expect(
      page.locator(`[data-stack-row="${id}"] td`).first()
    ).toHaveText(clean(all[pkg]));
  }

  const missing = await table
    .locator('[data-stack-row] td:nth-child(2)')
    .evaluateAll(
      (cells) => cells.filter((cell) => !(cell.textContent ?? '').trim()).length
    );

  expect(missing).toBe(0);
});

test('integrations block lists only tools that appear in the journal', async ({
  page
}) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const block = page.locator('#workflow-integrations');
  const tools = readJournal().flatMap((entry) => entry.tools ?? []);
  const items = block.locator('[data-integration]');

  expect(await items.count()).toBeGreaterThan(0);

  const names = await items.evaluateAll((nodes) =>
    nodes.map((node) => node.querySelector('span')?.textContent?.trim() ?? '')
  );

  for (const name of names) {
    expect(tools.some((tool) => tool.includes(name.replace(' MCP', '')))).toBe(
      true
    );
  }

  await expect(block).toContainText('Скиллы');
  await expect(block).toContainText('Плагины');
  await expect(block).toContainText('Коннекторы');
});

test('key prompts expand to the verbatim journal text and link to the entry', async ({
  page
}) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const journal = readJournal();
  const items = page.locator('[data-key-prompt]');
  const count = await items.count();

  expect(count).toBeGreaterThanOrEqual(5);
  expect(count).toBeLessThanOrEqual(7);

  for (let index = 0; index < count; index += 1) {
    const item = items.nth(index);
    const id = (await item.getAttribute('data-key-prompt')) ?? '';
    const entry = journal.find((candidate) => candidate.id === id);
    const button = item.getByRole('button', { name: 'Показать полностью' });
    const full = item.locator('[data-prompt-full]');

    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(full).toBeHidden();

    await button.click();

    await expect(
      item.getByRole('button', { name: 'Свернуть' })
    ).toHaveAttribute('aria-expanded', 'true');
    await expect(full).toBeVisible();
    expect(await full.evaluate((node) => node.textContent)).toBe(
      replaceIsoDates(entry?.prompts[0] ?? '')
    );
    await expect(
      item.getByRole('link', { name: 'Запись журнала' })
    ).toHaveAttribute('href', `/ai-workflow/entries/${id}`);
  }
});

test('a journal entry page shows the entry and leads back', async ({
  page
}) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const link = page.locator('[data-key-prompt] a').first();
  const href = (await link.getAttribute('href')) ?? '';
  const id = href.split('/').pop() ?? '';
  const entry = readJournal().find((candidate) => candidate.id === id);

  await link.click();
  await expect(page).toHaveURL(href);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('[data-entry-block="mistakes"]')).toBeVisible();
  await expect(
    page.getByText(replaceIsoDates(entry?.prompts[0] ?? '').slice(0, 40), {
      exact: false
    })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'К разделу AI Workflow' })
  ).toBeVisible();
});

test('author and review distribution adds up to the entry count', async ({
  page
}) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const total = readJournal().length;
  const sum = async (name: string) =>
    (await page.locator(`[data-count-list="${name}"] dd`).allInnerTexts())
      .map(toNumber)
      .reduce((acc, value) => acc + value, 0);

  expect(await sum('authors')).toBe(total);
  expect(await sum('reviews')).toBe(total);
});

test('mistakes block totals match the journal fields', async ({ page }) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const journal = readJournal();
  const sumOf = (pick: (entry: IJournalFile) => string[] | undefined) =>
    journal.reduce((acc, entry) => acc + (pick(entry)?.length ?? 0), 0);
  const summaries = await page
    .locator('[data-notes-stage] > button')
    .allInnerTexts();
  const numbers = summaries.map((text) =>
    (text.match(/\d+/g) ?? []).map(Number)
  );

  expect(numbers.reduce((acc, [, mistakes = 0]) => acc + mistakes, 0)).toBe(
    sumOf((entry) => entry.aiMistakes)
  );
  expect(numbers.reduce((acc, [, , fixes = 0]) => acc + fixes, 0)).toBe(
    sumOf((entry) => entry.ownerFixes)
  );

  const first = page.locator('[data-notes-stage]').first();

  await first.locator(':scope > button').click();
  await expect(first.locator('li').first()).toBeVisible();
});

test('token block is consistent or honestly unavailable', async ({ page }) => {
  await page.goto(WORKFLOW_PATH);
  await revealAll(page);

  const unavailable = page.locator('[data-usage-unavailable]');

  if ((await unavailable.count()) > 0) {
    await expect(unavailable).toContainText(
      'Точная статистика токенов недоступна'
    );

    return;
  }

  const read = async (name: string) =>
    page.locator(`[data-usage-table="${name}"]`).evaluate((table) => {
      const rows = [...table.querySelectorAll('tbody tr')];
      const values = rows.map((row) =>
        [...row.querySelectorAll('td')].map((cell) =>
          Number((cell.textContent ?? '').replace(/\D/g, ''))
        )
      );
      const total = values.pop() ?? [];

      return { values, total };
    });

  for (const name of ['days', 'models']) {
    const { values, total } = await read(name);

    expect(values.length).toBeGreaterThan(0);
    total.forEach((cell, column) => {
      expect(values.reduce((acc, row) => acc + (row[column] ?? 0), 0)).toBe(
        cell
      );
    });
  }
});

test('stack areas answer for backend and database honestly', async ({
  page
}) => {
  await page.goto(STACK_PATH);
  await revealAll(page);

  for (const area of ['frontend', 'backend', 'database', 'hosting']) {
    await expect(page.locator(`[data-stack-area="${area}"]`)).toBeVisible();
  }

  await expect(
    page.locator('[data-stack-area="backend"] dd').first()
  ).toHaveText('Нет.');
  await expect(
    page.locator('[data-stack-area="database"] dd').first()
  ).toHaveText('Нет.');
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const route of [WORKFLOW_PATH, STACK_PATH, ENTRY_PATH]) {
    test(`${route} has no axe violations in ${colorScheme} theme`, async ({
      page
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(route);
      await revealAll(page);

      const results = await new AxeBuilder({ page }).analyze();

      expect(results.violations).toEqual([]);
    });
  }
}

for (const glass of [false, true]) {
  for (const route of [WORKFLOW_PATH, STACK_PATH, ENTRY_PATH]) {
    for (const width of WIDTHS) {
      test(`${route} has no horizontal page scroll at ${width}px ${glass ? 'with' : 'without'} glass mode`, async ({
        page
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route);
        await revealAll(page);

        if (glass) await enableGlass(page);

        const size = await page.evaluate(() => ({
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          client: document.documentElement.clientWidth
        }));

        expect(size.document).toBeLessThanOrEqual(size.client);
        expect(size.body).toBeLessThanOrEqual(size.client);
      });
    }
  }
}
