import { test, expect } from '../fixtures';
import { CarRentalLandingPage } from '../../pages/CarRentalLandingPage';
import { CurrencyPicker } from '../../pages/CurrencyPicker';
import { CustomerServicePage } from '../../pages/CustomerServicePage';

test.describe('Booking.com Car Rental', () => {

  test('landing page renders correctly', async ({ page }) => {
    const landing = new CarRentalLandingPage(page);
    await landing.goto();

    await expect(landing.heading()).toHaveText('Car rentals for any kind of trip');
    await expect(landing.pickupInput()).toBeVisible();
    await expect(landing.searchButton()).toBeVisible();
    await expect(landing.dropoffToggle()).toBeVisible();
  });

  test('currency switcher updates displayed currency', async ({ page }) => {
    const landing = new CarRentalLandingPage(page);
    const picker = new CurrencyPicker(page);

    await landing.goto();

    await landing.currencyTrigger().waitFor({ state: 'visible', timeout: 10000 });
    await landing.currencyTrigger().click();
    await expect(picker.modal()).toBeVisible({ timeout: 8000 });

    await picker.selectCurrency('USD');
    await page.waitForTimeout(1000);

    const triggerText = await picker.currencyTriggerText();
    expect(triggerText).toContain('USD');
  });

  test('customer service link navigates to contact/help page', async ({ page }) => {
    const landing = new CarRentalLandingPage(page);
    const servicePage = new CustomerServicePage(page);

    await landing.goto();

    const helpLink = page.locator('[data-testid="header-help-center"]');
    await expect(helpLink).toBeVisible();

    await Promise.all([
      page.waitForURL(/ContactUs|help|support|contact/i, { timeout: 15000 }),
      helpLink.click(),
    ]);

    const currentUrl = servicePage.url();
    const isHelpOrContact =
      currentUrl.includes('ContactUs') ||
      currentUrl.includes('help') ||
      currentUrl.includes('support') ||
      currentUrl.includes('contact');

    expect(isHelpOrContact).toBe(true);
  });

});
