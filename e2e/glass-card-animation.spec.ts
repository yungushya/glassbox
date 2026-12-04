import { expect, test } from '@playwright/test';

import { sampleAppearance } from './helpers/cardAppearance';
import { DESKTOP_MIN_PX } from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';

const PATHS = ['/', '/orders/table', '/ai-workflow'];
const WIDTHS = [375, DESKTOP_MIN_PX, 1440, 1920];
const LOCALES = [
  { name: 'ru', prefix: '' },
  { name: 'en', prefix: '/en' }
];

test.describe.configure({ mode: 'parallel' });

for (const colorScheme of ['light', 'dark'] as const) {
  for (const locale of LOCALES) {
    for (const path of PATHS) {
      for (const width of WIDTHS) {
        test(`every annotation appears with the same animation on ${locale.name}${path} at ${width}px ${colorScheme}`, async ({
          page
        }) => {
          test.setTimeout(90_000);

          await page.emulateMedia({ colorScheme });
          await page.setViewportSize({ width, height: 900 });
          await page.goto(
            path === '/' ? locale.prefix || '/' : locale.prefix + path
          );
          await revealAll(page);

          const report = await sampleAppearance(page);

          if (width >= DESKTOP_MIN_PX) {
            expect(report.cards.length).toBeGreaterThan(1);

            const [first] = report.cards;

            for (const card of report.cards) {
              expect(card.animationName, card.id).toBe('enter-x');
              expect(card.duration, card.id).toBe(first?.duration);
              expect(card.easing, card.id).toBe(first?.easing);
              expect(card.middleOpacity, card.id).toBe(true);
              expect(card.middleTransform, card.id).toBe(true);
              expect(card.seenPending, card.id).toBe(true);
              expect(card.animatedWhilePending, card.id).toBe(false);
            }

            const withRows = report.cards.filter(
              (card) => card.rowAnimations > 0
            );

            expect(withRows.length).toBeGreaterThan(1);

            for (const card of withRows)
              expect(card.rowMiddleOpacity, card.id).toBe(true);
          } else {
            expect(report.dots.length).toBeGreaterThan(1);

            const [first] = report.dots;

            for (const dot of report.dots) {
              expect(dot.animationName, dot.id).toBe('dim-in');
              expect(dot.duration, dot.id).toBe(first?.duration);
              expect(dot.easing, dot.id).toBe(first?.easing);
              expect(dot.middleOpacity, dot.id).toBe(true);
            }
          }
        });
      }
    }
  }
}

test('annotations do not animate with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await revealAll(page);

  const report = await sampleAppearance(page);

  expect(report.cards.length).toBeGreaterThan(1);

  for (const card of report.cards) {
    expect(card.animationName, card.id).toBe('');
    expect(card.rowAnimations, card.id).toBe(0);
  }
});
