import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 3000);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  // four workers: full run 4.9-7.4 min against 9.5 min with two; timing tests (reveal, scan speed) can fail on a loaded machine and pass alone, six workers are too heavy for 16 GB
  workers: process.env.CI ? undefined : 4,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node scripts/ensure-build.mjs && pnpm start',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false
  }
});
