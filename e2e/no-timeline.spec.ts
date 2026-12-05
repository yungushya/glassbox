import { expect, test } from '@playwright/test';

import { enableGlass, openPage } from './helpers/glass';

const ROUTES = ['/', '/ai-workflow', '/stack'] as const;
const TIMELINE_UI =
  /Лента времени по коммитам|Каждая метка это один коммит|Ритм работы по истории коммитов|Типы коммитов|Коммиты по времени/;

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

  test(`${route} shows no timeline with glass mode`, async ({ page }) => {
    await openPage(page, route);
    await enableGlass(page);

    const text = await page.locator('body').innerText();

    expect(text).not.toMatch(TIMELINE_UI);
  });
}
