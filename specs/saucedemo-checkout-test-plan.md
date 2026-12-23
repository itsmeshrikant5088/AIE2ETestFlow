# SCRUM-101: SauceDemo Checkout Test Plan

## Scope and environment

- **Application:** https://www.saucedemo.com
- **Test account:** `standard_user` / `secret_sauce`
- **Browsers:** Chromium only in the current Playwright configuration; other browsers require a separate request.
- **Responsive coverage:** Repeat the core checkout flow at a mobile viewport.
- **Starting state:** Each scenario starts in a fresh browser context, logs in, and adds only the products specified in that scenario. Reset app state or create a new context between scenarios.
- **Reliable locators:** Prefer accessible roles and names, such as `getByRole('button', { name: 'Checkout' })`, `getByRole('textbox', { name: 'First Name' })`, and product-specific button names. Avoid positional selectors.

## Scenario 1: Review cart item details and proceed to checkout

**Acceptance criteria:** AC1, AC2  
**Starting state:** Fresh session; user is not logged in.  
**Test data:** Sauce Labs Backpack ($29.99), Sauce Labs Bike Light ($9.99).

1. Log in with the test account.
   - **Expected:** The Products page is shown.
2. Add the Backpack and Bike Light to the cart.
   - **Expected:** The cart indicator shows two items; each product's button changes to Remove.
3. Open the cart.
   - **Expected:** Both product names, descriptions, prices, and quantity 1 are shown.
4. Check whether the cart displays a calculated item subtotal or total.
   - **Expected:** The cart total is visible and equals $39.98. Record a defect if the cart provides no total.
5. Choose Checkout.
   - **Expected:** The Checkout: Your Information page is shown with First Name, Last Name, and Zip/Postal Code fields.

## Scenario 2: Continue shopping preserves cart contents

**Acceptance criteria:** AC1  
**Starting state:** Logged in with the Backpack in the cart.  
**Test data:** Sauce Labs Backpack.

1. Open the cart and choose Continue Shopping.
   - **Expected:** The Products page is shown and the cart count remains one.
2. Open the cart again.
   - **Expected:** The Backpack remains in the cart with its description and $29.99 price.

## Scenario 3: First name is required

**Acceptance criteria:** AC2  
**Starting state:** Logged in, with one item in the cart, on Checkout: Your Information.  
**Test data:** Leave all fields blank.

1. Choose Continue without entering any information.
   - **Expected:** Checkout does not advance and an alert says `Error: First Name is required`.

## Scenario 4: Last name is required

**Acceptance criteria:** AC2  
**Starting state:** Same as Scenario 3.  
**Test data:** First Name `Alex`; leave Last Name and Zip/Postal Code blank.

1. Enter `Alex` as First Name and choose Continue.
   - **Expected:** Checkout does not advance and an alert says `Error: Last Name is required`.

## Scenario 5: Zip/postal code is required

**Acceptance criteria:** AC2  
**Starting state:** Same as Scenario 3.  
**Test data:** First Name `Alex`, Last Name `Tester`; leave Zip/Postal Code blank.

1. Enter the first and last names and choose Continue.
   - **Expected:** Checkout does not advance and an alert says `Error: Postal Code is required`.

## Scenario 6: Valid checkout details show the order overview

**Acceptance criteria:** AC3  
**Starting state:** Logged in, with the Backpack and Bike Light in the cart, on Checkout: Your Information.  
**Test data:** First Name `Alex`, Last Name `Tester`, Zip/Postal Code `12345`.

1. Enter all three values and choose Continue.
   - **Expected:** Checkout: Overview shows both products and their prices, payment and shipping information, and Cancel and Finish actions.
2. Verify the price summary.
   - **Expected:** Item total $39.98, tax $3.20, total $43.18.

## Scenario 7: Invalid special characters are rejected

**Acceptance criteria:** AC5  
**Starting state:** Logged in, with one item in the cart, on Checkout: Your Information.  
**Test data:** First Name `!@#123`, Last Name `Tester`, Zip/Postal Code `!!!`.

1. Enter the test data and choose Continue.
   - **Expected:** A validation error is shown and checkout does not advance. Record a defect if these values are accepted.

## Scenario 8: Cancel from checkout information returns to the cart

**Business rules:** 5  
**Starting state:** Logged in, with the Backpack in the cart, on Checkout: Your Information.  
**Test data:** Sauce Labs Backpack.

1. Choose Cancel.
   - **Expected:** The cart is shown and still contains the Backpack.

## Scenario 9: Cancel from the order overview returns to the cart

**Acceptance criteria:** AC3; business rules: 5  
**Starting state:** Logged in, with the Backpack in the cart, on Checkout: Overview.  
**Test data:** First Name `Alex`, Last Name `Tester`, Zip/Postal Code `12345`.

1. Choose Cancel.
   - **Expected:** The cart is shown and still contains the Backpack.

## Scenario 10: Finish the order and verify confirmation

**Acceptance criteria:** AC4; business rules: 4  
**Starting state:** Logged in, with the Backpack in the cart, on Checkout: Overview.  
**Test data:** First Name `Alex`, Last Name `Tester`, Zip/Postal Code `12345`.

1. Choose Finish.
   - **Expected:** The order-confirmation page shows a success message and a Back Home button.
2. Choose Back Home.
   - **Expected:** The Products page is shown and the cart is empty.

## Scenario 11: Empty cart cannot proceed to checkout

**Business rules:** 3  
**Starting state:** Logged in with an empty cart.

1. Open the cart.
   - **Expected:** No products are listed; Checkout is not available or cannot advance.
2. If Checkout is presented, choose it.
   - **Expected:** The application prevents proceeding to checkout with an empty cart.

## Scenario 12: Checkout requires authentication

**Business rules:** 2  
**Starting state:** Fresh logged-out browser context.

1. Navigate directly to `/checkout-step-one.html`.
   - **Expected:** The user is redirected to the login page and cannot access checkout.

## Scenario 13: Browser Back and Forward preserves the cart

**Technical notes:** Navigation flow  
**Starting state:** Logged in, with the Backpack in the cart, on Checkout: Overview.  
**Test data:** First Name `Alex`, Last Name `Tester`, Zip/Postal Code `12345`.

1. Use the browser Back action.
   - **Expected:** Checkout: Your Information is shown and both cart items remain. Record checkout-field state as an observation; field retention is not an acceptance criterion.
2. Use the browser Forward action.
   - **Expected:** Checkout: Overview is restored with both cart items. Record any checkout-field state change as an observation.

## Scenario 14: Mobile checkout remains usable

**Technical notes:** Mobile responsiveness  
**Starting state:** Fresh mobile-sized browser context; logged in with the Backpack in the cart.  
**Test data:** First Name `Alex`, Last Name `Tester`, Zip/Postal Code `12345`.

1. Complete checkout through the order overview at a mobile viewport.
   - **Expected:** Form fields, item summary, totals, and actions are visible and usable without horizontal overflow or clipped controls.

## Exploratory execution findings

- **Cart review:** Adding the Backpack and Bike Light showed both products, descriptions, quantities, and prices. Continue Shopping preserved the cart. No item total or calculated total appeared on the cart page.
- **Required fields:** In Chromium, empty submission showed `Error: First Name is required`; supplying only the first name showed `Error: Last Name is required`; supplying both names without a postal code showed `Error: Postal Code is required`.
- **Invalid data:** First Name `!@#123` and Zip/Postal Code `!!!` were accepted and led to the overview, contrary to AC5.
- **Order overview:** The two-item example showed SauceCard payment, free Pony Express shipping, item total $39.98, tax $3.20, and total $43.18.
- **Cancellation:** Cancel on the information page returned to the cart and retained both items. Cancel on the overview returned to Products instead of the cart; the items remained in the cart.
- **Empty cart:** Checkout was available in an empty cart. Valid information advanced to an overview with $0.00 totals and an enabled Finish button. The exploratory run canceled without placing an empty order.
- **Order completion:** Finish displayed “Thank you for your order!” and an empty cart. Back Home returned to Products with the cart still empty.
- **Authentication:** Direct navigation to `/checkout-step-one.html` while logged out returned to the login page with an authentication error.
- **Browser history:** Back from the overview returned to the information form and cleared the entered values in the current manual and Chromium automated checks. Cart contents remained. Earlier cross-browser runs also observed cleared values in Firefox.
- **Mobile:** At 390 × 844, the overview had no horizontal overflow and both Cancel and Finish were visible.
- **Cross-browser observation:** In the WebKit Playwright run, submitting the empty checkout form returned to Products instead of displaying the required-first-name error. See the automated results for reproducibility.
- **Console:** Some navigation requests returned HTTP 401 in the browser console; product images and checkout interactions remained usable during exploration.
