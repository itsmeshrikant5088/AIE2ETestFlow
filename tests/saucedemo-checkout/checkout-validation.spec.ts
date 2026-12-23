import { expect, test } from '@playwright/test';
import { login, openCheckout } from './helpers';

test.describe('Checkout information validation', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await openCheckout(page, ['Sauce Labs Backpack']);
  });

  test('First name is required', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.screenshot({ path: testInfo.outputPath('first-name-required.png'), fullPage: true });
    await expect(page).toHaveURL(/checkout-step-one\.html$/);
    await expect(page.getByRole('alert')).toHaveText('Error: First Name is required');
  });

  test('Last name is required', async ({ page }) => {
    await page.getByRole('textbox', { name: 'First Name' }).fill('Alex');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toHaveText('Error: Last Name is required');
    await expect(page).toHaveURL(/checkout-step-one\.html$/);
  });

  test('Zip/postal code is required', async ({ page }) => {
    await page.getByRole('textbox', { name: 'First Name' }).fill('Alex');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('Tester');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('alert')).toHaveText('Error: Postal Code is required');
    await expect(page).toHaveURL(/checkout-step-one\.html$/);
  });

  test('Reject invalid special characters in checkout information', async ({ page }, testInfo) => {
    await page.getByRole('textbox', { name: 'First Name' }).fill('!@#123');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('Tester');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('!!!');
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.screenshot({ path: testInfo.outputPath('invalid-checkout-data.png'), fullPage: true });
    await expect(page).toHaveURL(/checkout-step-one\.html$/);
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('Cancel checkout information returns to the cart', async ({ page }) => {
    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page).toHaveURL(/cart\.html$/);
    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
  });
});
