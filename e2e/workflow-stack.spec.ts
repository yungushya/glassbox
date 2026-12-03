import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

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

const enableGlass = async (page: Page) => {
  await page.getByRole('switch', { name: 'Glass mode' }).first().click();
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
        .querySelector('[data-site-header] [role="switch"]')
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

  await expect(page.locator('main section')).toHaveCount(5);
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

for (const colorScheme of ['light', 'dark'] as const) {
  for (const route of [WORKFLOW_PATH, STACK_PATH]) {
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
  for (const route of [WORKFLOW_PATH, STACK_PATH]) {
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
