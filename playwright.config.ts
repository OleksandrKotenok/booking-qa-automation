import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  projects: [
    {
      name: 'chromium',
      testDir: './tests/ui',
      timeout: 90000,
      use: {
        headless: false,
        viewport: { width: 1280, height: 720 },
        locale: 'en-US',
        timezoneId: 'America/New_York',
        trace: 'on-first-retry',
        ...devices['Desktop Chrome'],
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      timeout: 15000,
      use: {
        baseURL: 'https://api.restful-api.dev',
        extraHTTPHeaders: { 'Content-Type': 'application/json' },
      },
    },
  ],
});
