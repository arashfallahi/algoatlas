import { defineConfig } from '@playwright/test';
import { resolve } from 'node:path';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env['CI'],
  // Keep the CPU-intensive accessibility scans and QuickJS runs separate on CI.
  workers: process.env['CI'] ? 1 : undefined,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL,
    channel: process.env['PLAYWRIGHT_CHANNEL'],
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // Serve the production assets with their Pages headers and SPA fallback.
  webServer: {
    command:
      'wrangler pages dev . --cwd dist/angular-algorithm/browser --ip 127.0.0.1 --port 4173 --log-level error',
    url: baseURL,
    // Keep this test server independent of the developer's Wrangler sessions.
    env: {
      WRANGLER_REGISTRY_PATH: resolve('.wrangler/e2e-registry'),
      WRANGLER_SEND_METRICS: 'false',
      WRANGLER_WRITE_LOGS: 'false',
    },
  },
});
