import { Page } from '@playwright/test';

export class CurrencyPicker {
  constructor(private readonly page: Page) {}

  modal() {
    return this.page.locator('[data-testid="selection-modal"]');
  }

  async selectCurrency(code: string) {
    const item = this.page.locator('[data-testid="selection-item"]').filter({ hasText: code }).first();
    await item.click();
  }

  async close() {
    const closeBtn = this.page.locator('[data-testid="selection-modal-close"]');
    const visible = await closeBtn.isVisible({ timeout: 2000 }).catch(() => false);
    if (visible) await closeBtn.click();
  }

  currencyTriggerText() {
    return this.page.locator('[data-testid="header-currency-picker-trigger"]').textContent();
  }
}
