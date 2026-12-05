import { expect, test } from '@playwright/test';

import { DESKTOP_MIN_PX } from './helpers/glassPolish';
import { revealAll } from './helpers/revealAll';
import { sampleScanContent } from './helpers/scanContent';
import { GLASS_CASES } from './matrix';

test.describe.configure({ mode: 'parallel' });

for (const { colorScheme, locale, path, width } of GLASS_CASES) {
  test(`annotation content waits for the scan line on ${locale.name}${path} at ${width}px ${colorScheme}`, async ({
    page
  }) => {
    test.setTimeout(90_000);

    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path === '/' ? locale.prefix || '/' : locale.prefix + path);
    await revealAll(page);

    const report = await sampleScanContent(page);

    expect(report.blocks).toBeGreaterThan(1);
    expect(report.earlyText).toEqual([]);
    expect(report.earlyReachable).toEqual([]);
    expect(report.earlyMarks).toEqual([]);
    expect(report.partialCards).toEqual([]);

    if (width >= DESKTOP_MIN_PX) {
      expect(report.sawPending).toBe(true);
      expect(report.sawShown).toBe(true);
      expect(report.finalShownCards).toBeGreaterThan(0);
    } else {
      expect(report.finalDots).toBe(report.blocks);
    }
  });
}
