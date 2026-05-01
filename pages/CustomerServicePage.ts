import { Page } from '@playwright/test';

export class CustomerServicePage {
  constructor(private readonly page: Page) {}

  async waitForLoad() {
    await this.page.waitForLoadState('domcontentloaded', { timeout: 20000 });
  }

  url() {
    return this.page.url();
  }

  topicList() {
    return this.page.locator('ul, ol, [class*="topic"], [class*="category"], [class*="help"]').first();
  }
}
