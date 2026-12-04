import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { enableGlass, openPage } from './helpers/glass';

const ROUTES = ['/', '/ai-workflow', '/stack'] as const;
const WIDTHS = [375, 768, 1440] as const;
const TIMELINE_UI =
  /Лента времени по коммитам|Каждая метка это один коммит|Ритм работы по истории коммитов|Типы коммитов|Коммиты по времени|Показать данные/;

for (const route of ROUTES) {
  test(`${route} opens without any timeline`, async ({ page }) => {
    await openPage(page, route);

    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

    const text = await page.locator('body').innerText();

    expect(text).not.toMatch(TIMELINE_UI);
    await expect(page.locator('[data-timeline-count]')).toHaveCount(0);
    await expect(
      page.locator('[data-xray-id="workflow-timeline"]')
    ).toHaveCount(0);
  });

  for (const width of WIDTHS) {
    for (const glass of [false, true]) {
      test(`${route} has no horizontal scroll at ${width}px ${glass ? 'with' : 'without'} glass mode`, async ({
        page
      }) => {
        await openPage(page, route, width);

        if (glass) await enableGlass(page);

        const size = await page.evaluate(() => ({
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          client: document.documentElement.clientWidth
        }));

        expect(size.document).toBeLessThanOrEqual(size.client);
        expect(size.body).toBeLessThanOrEqual(size.client);

        if (glass) {
          const text = await page.locator('body').innerText();

          expect(text).not.toMatch(TIMELINE_UI);
        }
      });
    }
  }

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${route} has no axe violations in ${colorScheme} theme`, async ({
      page
    }) => {
      await page.emulateMedia({ colorScheme });
      await openPage(page, route);

      const results = await new AxeBuilder({ page }).analyze();

      expect(results.violations).toEqual([]);
    });
  }
}
