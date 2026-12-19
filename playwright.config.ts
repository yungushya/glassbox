import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 3000);

export default defineConfig({
  testDir: './e2e',
  testIgnore: [
    // hidden pages (/stack, /ai-workflow and journal entries) are not shown on the site, specs that cover only them are kept but not run
    '**/english-hidden.spec.ts',
    '**/entry-titles.spec.ts',
    '**/no-timeline.spec.ts',
    '**/time-format.spec.ts',
    '**/workflow-scroll.spec.ts',
    '**/workflow-stack.spec.ts',
    '**/glass-collapse.spec.ts'
  ],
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
    command: 'pnpm start',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false
  }
});
