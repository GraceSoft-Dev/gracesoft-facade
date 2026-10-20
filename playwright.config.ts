import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  // Baselines are per-platform because font rasterisation differs between OSes.
  // CI creates missing Linux baselines on first run; commit them via the "Update snapshots" workflow.
  updateSnapshots: process.env.CI ? 'missing' : 'none',
  snapshotPathTemplate: '{testDir}/__screenshots__/{platform}/{testFilePath}/{arg}{ext}',
  expect: {
    // Long full-page captures (the brand guide) can exceed the 5s default under parallel load.
    timeout: 15_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `node scripts/playground-assets.mjs && node scripts/serve.mjs --port ${PORT}`,
    url: `http://localhost:${PORT}/playground/`,
    reuseExistingServer: !process.env.CI,
  },
});
