import { expect, test } from '@playwright/test';
import {
  enterCheckoutInformation,
  login,
  openCheckout,
} from './helpers';

test.describe('Order overview and completion', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await openCheckout(page, ['Sauce Labs Backpack', 'Sauce Labs Bike Light']);
    await enterCheckoutInformation(page);
    await page.getByRole('button', { name: 'Continue' }).click();
  });

  test('Valid information displays the order overview and totals', async ({ page }) => {
    await expect(page.getByText('SauceCard #31337')).toBeVisible();
    await expect(page.getByText('Free Pony Express Delivery!')).toBeVisible();
    await expect(page.getByText('Item total: $39.98')).toBeVisible();
    await expect(page.getByText('Tax: $3.20')).toBeVisible();
    await expect(page.getByText('Total: $43.18')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Finish' })).toBeVisible();
  });

  test('Cancel from the overview returns to the cart', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: 'Cancel' }).click();

    await page.screenshot({ path: testInfo.outputPath('overview-cancel.png'), fullPage: true });
    await expect(page).toHaveURL(/cart\.html$/);
    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
  });

  test('Finish confirms the order and clears the cart', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: 'Finish' }).click();

    await page.screenshot({ path: testInfo.outputPath('order-confirmation.png'), fullPage: true });
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Back Home' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
    await page.getByRole('button', { name: 'Back Home' }).click();
    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(page.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
  });

  test('Browser back and forward navigation preserves cart contents', async ({ page }, testInfo) => {
    await page.goBack();

    await expect(page).toHaveURL(/checkout-step-one\.html$/);
    await page.screenshot({ path: testInfo.outputPath('checkout-back-navigation.png'), fullPage: true });
    await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/checkout-step-two\.html$/);
    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();
  });

  test('Mobile checkout has usable controls without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );

    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Finish' })).toBeVisible();
    expect(hasHorizontalOverflow).toBe(false);
  });
});
