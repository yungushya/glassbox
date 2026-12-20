import { expect, type Page, test } from '@playwright/test';

const DASHBOARD_PATH = '/orders/dashboard';
const METRICS = '[data-testid="dashboard-metrics"]';

interface IMetricTrace {
  widths: number[];
  texts: string[];
}

const installSampler = (page: Page) =>
  page.addInitScript(() => {
    const traces: Record<string, { widths: number[]; texts: string[] }> = {};

    (window as unknown as { __traces: typeof traces }).__traces = traces;

    let fontsReady = false;

    void document.fonts.ready.then(() => {
      fontsReady = true;
    });

    const tick = () => {
      for (const metric of document.querySelectorAll<HTMLElement>(
        '[data-metric]'
      )) {
        const key = metric.dataset.metric ?? '';
        const live = metric.querySelector<HTMLElement>('[data-count-live]');

        if (!live || !fontsReady) continue;
        if (document.fonts.status !== 'loaded' || document.fonts.size === 0)
          continue;

        const trace = (traces[key] ??= { widths: [], texts: [] });
        const width = (live.parentElement ?? live).getBoundingClientRect()
          .width;

        trace.widths.push(width);

        if (trace.texts.at(-1) !== live.textContent)
          trace.texts.push(live.textContent ?? '');
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  });

const readTraces = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { __traces: Record<string, IMetricTrace> }).__traces
  );

const readFinals = (page: Page) =>
  page
    .locator('[data-metric] [data-count-value]')
    .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));

const readLives = (page: Page) =>
  page
    .locator('[data-metric] [data-count-live]')
    .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));

test('metrics count up to the exact value without layout shift', async ({
  page
}) => {
  await installSampler(page);
  await page.goto(DASHBOARD_PATH);
  await page.locator(METRICS).scrollIntoViewIfNeeded();

  await expect
    .poll(
      async () => {
        const isFinal =
          (await readLives(page)).join('|') ===
          (await readFinals(page)).join('|');
        const steps = (await readTraces(page)).visits?.texts.length ?? 0;

        return isFinal && steps > 2;
      },
      { timeout: 10_000 }
    )
    .toBe(true);

  const finals = await readFinals(page);

  expect(finals).toHaveLength(5);

  for (const final of finals) expect(final).toMatch(/\d/);

  const traces = await readTraces(page);
  const visits = traces.visits;

  expect(visits?.texts.length ?? 0).toBeGreaterThan(2);

  for (const trace of Object.values(traces)) {
    const widths = trace.widths;

    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(0.5);
  }

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth
    )
  ).toBe(true);
});

test('metrics keep the final value for assistive tech', async ({ page }) => {
  await page.goto(DASHBOARD_PATH);

  const live = page.locator('[data-metric] [data-count-live]').first();
  const final = page.locator('[data-metric] [data-count-value]').first();

  await expect(live).toHaveAttribute('aria-hidden', 'true');
  await expect(final).toHaveText(/\d/);
  await expect(final).not.toHaveAttribute('aria-hidden', 'true');
});

test('metrics do not replay after the period changes', async ({ page }) => {
  await page.goto(DASHBOARD_PATH);
  await page.locator(METRICS).scrollIntoViewIfNeeded();

  await expect
    .poll(async () => (await readLives(page)).join('|'), { timeout: 10_000 })
    .toBe((await readFinals(page)).join('|'));

  await page.getByRole('button', { name: '7 дней' }).click();
  await expect(page.getByRole('button', { name: '7 дней' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );

  expect((await readLives(page)).join('|')).toBe(
    (await readFinals(page)).join('|')
  );
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('metrics show the final value at once', async ({ page }) => {
    await installSampler(page);
    await page.goto(DASHBOARD_PATH);
    await page.locator(METRICS).scrollIntoViewIfNeeded();
    await expect(page.locator('[data-metric] [data-count-live]')).toHaveCount(
      5
    );

    const traces = await readTraces(page);

    for (const trace of Object.values(traces))
      expect(trace.texts).toHaveLength(1);

    expect((await readLives(page)).join('|')).toBe(
      (await readFinals(page)).join('|')
    );
  });
});

test.describe('narrow screen', () => {
  test.use({ viewport: { width: 320, height: 700 } });

  test('metrics do not cause horizontal scroll', async ({ page }) => {
    await page.goto(DASHBOARD_PATH);
    await page.locator(METRICS).scrollIntoViewIfNeeded();
    await expect
      .poll(async () => (await readLives(page)).join('|'), { timeout: 10_000 })
      .toBe((await readFinals(page)).join('|'));

    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth
      )
    ).toBe(true);
  });
});
