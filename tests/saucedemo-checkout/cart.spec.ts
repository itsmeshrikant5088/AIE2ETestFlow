import { expect, test } from '@playwright/test';
import { addToCart, appUrl, login } from './helpers';

test.describe('Cart review', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Review cart items and their calculated total', async ({ page }, testInfo) => {
    await addToCart(page, 'Sauce Labs Backpack');
    await addToCart(page, 'Sauce Labs Bike Light');
    await page.getByRole('button', { name: /Cart,/ }).click();

    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
    await expect(page.getByText('Sauce Labs Bike Light', { exact: true })).toBeVisible();
    await expect(page.getByText('$29.99', { exact: true })).toBeVisible();
    await expect(page.getByText('$9.99', { exact: true })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('cart-review.png'), fullPage: true });
    await expect(page.getByText('Item total: $39.98', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue Shopping' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeVisible();
  });

  test('Continue shopping preserves cart contents', async ({ page }) => {
    await addToCart(page, 'Sauce Labs Backpack');
    await page.getByRole('button', { name: /Cart,/ }).click();
    await page.getByRole('button', { name: 'Continue Shopping' }).click();

    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(page.getByRole('button', { name: /Cart, 1 item/ })).toBeVisible();
    await page.getByRole('button', { name: /Cart,/ }).click();
    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
  });

  test('An empty cart cannot proceed to checkout', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: /Cart,/ }).click();
    const checkoutButton = page.getByRole('button', { name: 'Checkout' });

    if (await checkoutButton.isEnabled()) {
      await checkoutButton.click();
      if (page.url().endsWith('checkout-step-one.html')) {
        await page.getByRole('textbox', { name: 'First Name' }).fill('Alex');
        await page.getByRole('textbox', { name: 'Last Name' }).fill('Tester');
        await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('12345');
        await page.getByRole('button', { name: 'Continue' }).click();
      }
    }
    await page.screenshot({ path: testInfo.outputPath('empty-cart-checkout.png'), fullPage: true });
    await expect(page).not.toHaveURL(/checkout-step-two\.html$|checkout-complete\.html$/);
  });

  test('Checkout requires authentication', async ({ page }) => {
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByRole('button', { name: 'Logout' }).click();
    await page.goto(`${appUrl}/checkout-step-one.html`);

    await expect(page.getByRole('form', { name: 'Login' })).toBeVisible();
    await expect(page).toHaveURL(`${appUrl}/`);
    await expect(page.getByRole('alert')).toContainText('You can only access');
  });
});
