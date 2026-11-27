import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  workers: 2,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4328',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `"${process.execPath}" "${fileURLToPath(new URL('./node_modules/astro/bin/astro.mjs', import.meta.url))}" preview --host 127.0.0.1 --port 4328`,
    url: 'http://127.0.0.1:4328',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
