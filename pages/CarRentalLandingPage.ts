import { Page } from '@playwright/test';

export class CarRentalLandingPage {
  readonly url = 'https://www.booking.com/cars/index.html';

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.dismissCookieBanner();
  }

  private async dismissCookieBanner() {
    const banner = this.page.locator('#onetrust-accept-btn-handler, [id*="cookie"] button, button[aria-label*="accept" i]').first();
    const visible = await banner.isVisible({ timeout: 3000 }).catch(() => false);
    if (visible) await banner.click().catch(() => {});
  }

  heading() {
    return this.page.getByRole('heading', { level: 1 });
  }

  pickupInput() {
    return this.page.getByPlaceholder('Airport, city, or station');
  }

  searchButton() {
    return this.page.getByRole('button', { name: 'Search' });
  }

  dropoffToggle() {
    return this.page.getByLabel(/drop car off/i);
  }

  currencyTrigger() {
    return this.page.locator('[data-testid="header-currency-picker-trigger"]');
  }
}
