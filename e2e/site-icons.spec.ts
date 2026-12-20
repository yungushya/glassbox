import { expect, test } from '@playwright/test';

test('metadata links the icon set and theme colors', async ({
  page,
  request
}) => {
  await page.goto('/');

  const hrefs = await page
    .locator('link[rel~="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href') ?? '')
    );

  expect(hrefs.some((href) => href.includes('icon.svg'))).toBe(true);
  expect(hrefs.some((href) => href.includes('favicon.ico'))).toBe(true);
  expect(hrefs.some((href) => href.includes('apple-icon'))).toBe(true);

  for (const href of hrefs) {
    const response = await request.get(href);

    expect(response.ok(), href).toBe(true);
  }

  const themeColors = await page
    .locator('meta[name="theme-color"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => ({
        media: node.getAttribute('media'),
        content: node.getAttribute('content')
      }))
    );

  expect(themeColors).toEqual([
    { media: '(prefers-color-scheme: light)', content: '#eef0ff' },
    { media: '(prefers-color-scheme: dark)', content: '#0a0c24' }
  ]);

  const manifest = await (await request.get('/manifest.webmanifest')).json();
  const sources = (manifest.icons as { src: string; purpose?: string }[]).map(
    (icon) => icon.src
  );

  expect(sources).toContain('/icon-maskable-512.png');

  for (const src of sources) {
    expect((await request.get(src)).ok(), src).toBe(true);
  }
});
