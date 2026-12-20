import { expect, type Page, test } from '@playwright/test';

import { enableGlass, NOTE_SELECTOR, SCAN_TIMEOUT_MS } from './helpers/glass';

const TOGGLE = 'button[aria-controls]:not([data-icon-button])';
const MAX_FRAMES = 90;
const STABLE_FRAMES = 6;

interface ITrace {
  label: string;
  start: number;
  frames: number[];
  expanded: string | null;
  isFocused: boolean;
}

const runToggle = (page: Page, scope: string, index: number) =>
  page.evaluate(
    async ({ scopeSelector, toggleSelector, position, maxFrames, stable }) => {
      const root = document.querySelector(scopeSelector);
      const buttons = Array.from(
        root?.querySelectorAll<HTMLButtonElement>(toggleSelector) ?? []
      ).filter(
        (button) =>
          button.getAttribute('aria-expanded') === 'false' &&
          !button.closest('[inert]')
      );
      const button = buttons[position];

      if (!button) return null;

      const row = button.closest('li');

      if (!row) return null;

      const nextFrame = () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const measure = () => row.getBoundingClientRect().height;
      const start = measure();
      const frames: number[] = [];

      button.focus();
      button.click();
      frames.push(measure());

      let same = 0;

      for (let index = 0; index < maxFrames && same < stable; index += 1) {
        await nextFrame();

        const height = measure();

        same = height === frames.at(-1) ? same + 1 : 0;
        frames.push(height);
      }

      return {
        label: button.getAttribute('aria-label') ?? button.textContent ?? '',
        start,
        frames,
        expanded: button.getAttribute('aria-expanded'),
        isFocused: document.activeElement === button
      } satisfies ITrace;
    },
    {
      scopeSelector: scope,
      toggleSelector: TOGGLE,
      position: index,
      maxFrames: MAX_FRAMES,
      stable: STABLE_FRAMES
    }
  );

const collapseBack = (page: Page, scope: string, label: string) =>
  page.evaluate(
    async ({ scopeSelector, toggleSelector, name, maxFrames, stable }) => {
      const button = Array.from(
        document
          .querySelector(scopeSelector)
          ?.querySelectorAll<HTMLButtonElement>(toggleSelector) ?? []
      ).find((item) =>
        (item.getAttribute('aria-label') ?? item.textContent ?? '').includes(
          name
        )
      );

      if (!button) return null;

      const row = button.closest('li');

      if (!row) return null;

      const nextFrame = () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const measure = () => row.getBoundingClientRect().height;
      const frames: number[] = [];

      button.focus();
      button.click();
      frames.push(measure());

      let same = 0;

      for (let index = 0; index < maxFrames && same < stable; index += 1) {
        await nextFrame();

        const height = measure();

        same = height === frames.at(-1) ? same + 1 : 0;
        frames.push(height);
      }

      return {
        frames,
        expanded: button.getAttribute('aria-expanded'),
        isFocused: document.activeElement === button
      };
    },
    {
      scopeSelector: scope,
      toggleSelector: TOGGLE,
      name: label,
      maxFrames: MAX_FRAMES,
      stable: STABLE_FRAMES
    }
  );

const hasIntermediate = (start: number, frames: number[]) => {
  const end = frames.at(-1) ?? start;
  const low = Math.min(start, end);
  const high = Math.max(start, end);

  return frames.some((height) => height > low + 1 && height < high - 1);
};

const openCards = async (page: Page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await enableGlass(page);
  await expect(
    page.locator(`${NOTE_SELECTOR}[data-visible="true"]`).first()
  ).toBeVisible({ timeout: SCAN_TIMEOUT_MS });
};

test('annotation items expand and collapse smoothly in the card', async ({
  page
}) => {
  test.setTimeout(90_000);
  await openCards(page);

  const scope = `${NOTE_SELECTOR}[data-visible="true"]`;
  let checked = 0;

  for (let index = 0; index < 3; index += 1) {
    const expand = await runToggle(page, scope, 0);

    if (!expand) break;

    checked += 1;

    const end = expand.frames.at(-1) ?? 0;

    expect(end, expand.label).toBeGreaterThan(expand.start + 4);
    expect(hasIntermediate(expand.start, expand.frames), expand.label).toBe(
      true
    );
    expect(expand.expanded).toBe('true');
    expect(expand.isFocused).toBe(true);

    const collapse = await collapseBack(
      page,
      scope,
      expand.label.split(':')[0] ?? ''
    );

    expect(collapse?.expanded).toBe('false');
    expect(collapse?.isFocused).toBe(true);
    expect(hasIntermediate(end, collapse?.frames ?? [])).toBe(true);
    expect(
      Math.abs((collapse?.frames.at(-1) ?? 0) - expand.start)
    ).toBeLessThan(2);
  }

  expect(checked).toBeGreaterThan(0);
});

test('annotation items expand smoothly in the sheet', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await enableGlass(page);

  const dots = page.getByRole('button', { name: /Как сделано/ });

  await expect(dots.first()).toBeVisible({ timeout: SCAN_TIMEOUT_MS });
  await dots.first().click();
  await expect(page.getByRole('dialog')).toBeVisible();

  const expand = await runToggle(page, '[role="dialog"]', 0);

  expect(expand).not.toBeNull();
  expect(hasIntermediate(expand?.start ?? 0, expand?.frames ?? [])).toBe(true);
  expect(expand?.expanded).toBe('true');
  expect(expand?.isFocused).toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('items change height at once', async ({ page }) => {
    await openCards(page);

    const expand = await runToggle(
      page,
      `${NOTE_SELECTOR}[data-visible="true"]`,
      0
    );

    expect(expand).not.toBeNull();

    const end = expand?.frames.at(-1) ?? 0;

    expect(end).toBeGreaterThan((expand?.start ?? 0) + 4);
    const settled = expand?.frames.slice(1) ?? [];

    expect(settled, String(expand?.frames)).toEqual(settled.map(() => end));
    expect(expand?.expanded).toBe('true');
  });
});
