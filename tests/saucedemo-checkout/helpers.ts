import { expect, type Page } from '@playwright/test';

export const appUrl = 'https://www.saucedemo.com';

export async function login(page: Page) {
  await page.goto(appUrl);
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  await page.getByRole('textbox', { name: 'Password' }).fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory\.html$/);
}

export async function addToCart(page: Page, productName: string) {
  const product = page.locator('.inventory_item').filter({ hasText: productName });
  await product.getByRole('button', { name: 'Add to cart' }).click();
}

export async function openCheckout(page: Page, productNames: string[]) {
  for (const productName of productNames) {
    await addToCart(page, productName);
  }

  await page.getByRole('button', { name: /Cart,/ }).click();
  await page.getByRole('button', { name: 'Checkout' }).click();
}

export async function enterCheckoutInformation(page: Page) {
  await page.getByRole('textbox', { name: 'First Name' }).fill('Alex');
  await page.getByRole('textbox', { name: 'Last Name' }).fill('Tester');
  await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('12345');
}
