import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { CARDS_PX } from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';
import { settleAnimations } from './helpers/settleAnimations';
import { SCHEMES } from './matrix';

const SCAN_TIMEOUT_MS = 15_000;
const NOTE_SELECTOR = 'article[id^="glass-note-"]';
const SWITCH_NAME = 'Glass mode';
const AXE_GLASS_PATHS = [
  '/',
  '/orders/form',
  '/orders/table',
  '/orders/dashboard',
  '/ai-workflow'
] as const;

const enableGlass = async (page: Page) => {
  await page
    .getByRole('button', { name: SWITCH_NAME, exact: true })
    .first()
    .click();
};

test.describe('desktop', () => {
  test.use({ viewport: { width: CARDS_PX, height: 900 } });

  test('glass mode shows annotations, hides them and exits on escape', async ({
    page
  }) => {
    await page.goto('/');
    await revealAll(page);
    await enableGlass(page);

    await expect(page.locator('html')).toHaveAttribute('data-glass', 'on');
    await expect(page.locator(NOTE_SELECTOR)).toHaveCount(
      await page.locator('[data-xray-id]').count(),
      {
        timeout: SCAN_TIMEOUT_MS
      }
    );

    const hero = page.locator('[data-xray-id="hero"]');
    await expect(hero).toHaveAttribute('aria-describedby', 'glass-note-hero');

    const boxes = await page.locator(NOTE_SELECTOR).evaluateAll((notes) =>
      notes.map((note) => {
        const rect = note.getBoundingClientRect();

        return { top: rect.top, bottom: rect.bottom };
      })
    );
    const sorted = [...boxes].sort((a, b) => a.top - b.top);

    sorted.slice(1).forEach((box, index) => {
      expect(box.top).toBeGreaterThanOrEqual(sorted[index]!.bottom);
    });

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);

    await page.getByRole('button', { name: 'Скрыть аннотации' }).click();
    await expect(page.locator(NOTE_SELECTOR)).toHaveCount(0);

    await page.getByRole('button', { name: 'Показать аннотации' }).click();
    await expect(page.locator(NOTE_SELECTOR)).toHaveCount(
      await page.locator('[data-xray-id]').count()
    );

    await page.keyboard.press('Escape');
    await expect(page.locator('html')).not.toHaveAttribute('data-glass', 'on');
    await expect(page.locator(NOTE_SELECTOR)).toHaveCount(0);
  });

  test('glass toggle is a pressed button that works from the keyboard', async ({
    page
  }) => {
    await page.goto('/');

    const toggle = page
      .getByRole('button', { name: SWITCH_NAME, exact: true })
      .first();

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  test('annotation card shows journal data and no commit field', async ({
    page
  }) => {
    await page.goto('/');
    await enableGlass(page);

    const note = page.locator('#glass-note-hero');

    await expect(note).toBeVisible({ timeout: SCAN_TIMEOUT_MS });
    await expect(note).toContainText('Автор');
    await expect(note).toContainText('Кратко');
    await expect(note).not.toContainText('Коммит');
  });

  for (const path of AXE_GLASS_PATHS) {
    for (const colorScheme of SCHEMES) {
      test(`${path} has no axe violations with glass mode in ${colorScheme} theme`, async ({
        page
      }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        await revealAll(page);
        await enableGlass(page);
        await expect(page.locator(NOTE_SELECTOR).first()).toBeVisible({
          timeout: SCAN_TIMEOUT_MS
        });
        await settleAnimations(page);

        const results = await new AxeBuilder({ page })
          .disableRules(['heading-order'])
          .analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test('dots open a bottom sheet that closes on escape', async ({ page }) => {
    await page.goto('/');
    await enableGlass(page);

    const dots = page.getByRole('button', { name: /Как сделано/ });

    const blocksCount = await page.locator('[data-xray-id]').count();

    expect(blocksCount).toBeGreaterThan(0);
    await expect(dots).toHaveCount(blocksCount, { timeout: SCAN_TIMEOUT_MS });
    await expect(page.locator(NOTE_SELECTOR)).toHaveCount(0);

    await dots.first().click();

    const sheet = page.getByRole('dialog');

    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText(/Кратко|Промпт/);

    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-glass', 'on');

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);
  });

  test('home has no axe violations with the sheet open', async ({ page }) => {
    await page.goto('/');
    await enableGlass(page);
    await page
      .getByRole('button', { name: /Как сделано/ })
      .first()
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await settleAnimations(page);

    const results = await new AxeBuilder({ page })
      .disableRules(['heading-order'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.use({ viewport: { width: CARDS_PX, height: 900 } });

  test('annotations appear without scanning', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await enableGlass(page);

    await expect(page.locator(NOTE_SELECTOR)).toHaveCount(
      await page.locator('[data-xray-id]').count(),
      {
        timeout: SCAN_TIMEOUT_MS
      }
    );
  });
});
