import { test as base, Page, expect } from '@playwright/test';
import { firefox } from '@playwright/test';

export const test = base.extend<{ page: Page }>({
  page: async ({}, use) => {
    const browser = await firefox.launch({ headless: false });
    const context = await browser.newContext({
      locale: 'en-US',
      timezoneId: 'America/New_York',
      viewport: { width: 1280, height: 720 },
      geolocation: { latitude: 40.7128, longitude: -74.006 },
      permissions: ['geolocation'],
    });
    const page = await context.newPage();

    await use(page);

    await context.close();
    await browser.close();
  },
});

export { expect };
