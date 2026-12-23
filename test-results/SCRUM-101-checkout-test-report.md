# SCRUM-101 Checkout Test Execution Report

**Application:** [SauceDemo](https://www.saucedemo.com)  
**Execution date:** 2026-12-24  
**Automation:** Playwright 1.66.1  
**Browser/project:** Chromium only  
**Result:** **FAIL — 10 passed, 4 failed**

## Executive summary

All 14 checkout scenarios were executed in Chromium. Four failures reproduce checkout behavior gaps; these were kept as failures and are detailed below. The Chromium-only run generated the color-coded Allure report at `allure-report/index.html`.

| Measure | Chromium |
| --- | ---: |
| Planned scenarios | 14 |
| Manual scenarios checked | 14 |
| Automated tests | 14 |
| Passed | 10 |
| Failed | 4 |
| Skipped | 0 |

## Manual exploratory results

| Scenario | Result | Observation |
| --- | --- | --- |
| Cart item review | Fail | Cart shows item details and prices but no calculated total. |
| Continue Shopping | Pass | Returned to Products and preserved the cart. |
| First name required | Pass | Empty submission showed `Error: First Name is required`. |
| Last name required | Pass | Supplying only First Name showed `Error: Last Name is required`. |
| Postal code required | Pass | Supplying both names without a postal code showed `Error: Postal Code is required`. |
| Valid order overview | Pass | Two-item overview showed item total $39.98, tax $3.20, total $43.18, payment and shipping information. |
| Invalid special characters | Fail | First Name `!@#123` and postal code `!!!` were accepted. |
| Cancel from checkout information | Pass | Returned to the cart with its item intact. |
| Cancel from overview | Fail | Returned to Products instead of the cart; cart contents remained. |
| Empty cart checkout | Fail | Checkout proceeded to an overview with $0.00 totals and an enabled Finish button. No empty order was submitted. |
| Finish and Back Home | Pass | Confirmation appeared and the cart was empty afterward. |
| Logged-out direct checkout | Pass | Direct checkout navigation returned to the login page. |
| Browser Back/Forward | Pass for navigation/cart | Back returned to checkout information; Forward restored the overview and cart. Form fields cleared after Back; field retention is not an acceptance criterion. |
| Mobile checkout | Pass | At 390 × 844, the overview had no horizontal overflow; Cancel and Finish were visible. |

## Automated results

The configured test command runs the 14 checkout tests in Chromium and generates the Allure report even when tests fail.

| Run | Passed | Failed | Notes |
| --- | ---: | ---: | --- |
| Initial Chromium run | 9 | 5 | Four product issues plus a browser-history assertion beyond the documented requirement. |
| Targeted browser-history check | 1 | 0 | Verified Back/Forward navigation and cart preservation. |
| Final Chromium run | **10** | **4** | Browser-history assertion now matches the plan; four product failures remain. |

The browser-history test initially required checkout fields to be retained. The test plan only requires observing field state and checking that navigation/cart contents are preserved. Since Chromium manual and automated checks showed the fields clear while the cart remains, the test now verifies navigation and cart preservation; field clearing remains documented as an observation.

The requested healer agent could not start because its configured model is unsupported. Failure triage was completed directly. No assertions for the four product issues were weakened. The planner and Playwright MCP server were also unavailable in this environment; the existing test plan and suite were used.

## Defects

### QA-01 — Cart total is missing

- **Severity:** Medium; **acceptance criterion:** AC1
- **Steps:** Add the Backpack and Bike Light, then open the cart.
- **Expected:** The cart displays the calculated total of $39.98.
- **Actual:** Item details, quantities, and prices are shown, but no subtotal or total appears.
- **Evidence:** `test-evidence/saucedemo-checkout/cart-review.png`

### QA-02 — Invalid checkout values are accepted

- **Severity:** Medium; **acceptance criterion:** AC5
- **Steps:** Enter First Name `!@#123`, Last Name `Tester`, postal code `!!!`, then choose Continue.
- **Expected:** Validation prevents checkout from advancing.
- **Actual:** Checkout advances to the overview without an error.
- **Evidence:** `test-evidence/saucedemo-checkout/invalid-checkout-data.png`

### QA-03 — Empty cart can proceed to checkout

- **Severity:** High; **business rule:** Cart cannot be empty at checkout.
- **Steps:** Open an empty cart, choose Checkout, enter valid information, and choose Continue.
- **Expected:** The application blocks checkout with no items.
- **Actual:** The overview shows $0.00 totals and an enabled Finish button. No order was submitted.
- **Evidence:** `test-evidence/saucedemo-checkout/empty-cart-checkout.png`

### QA-04 — Overview Cancel returns to Products

- **Severity:** Medium; **acceptance criterion/business rule:** AC3; cancel returns to the cart.
- **Steps:** Reach Checkout: Overview and choose Cancel.
- **Expected:** Return to the cart with its items.
- **Actual:** Returns to Products; cart contents remain.
- **Evidence:** `test-evidence/saucedemo-checkout/overview-cancel.png`

## Coverage and recommendation

| Acceptance criterion | Chromium coverage | Result |
| --- | --- | --- |
| AC1 — Cart review | Cart contents and calculated total | Partial: cart total missing |
| AC2 — Required checkout information | First, last, and postal-code validations | Pass |
| AC3 — Order overview | Summary, totals, and cancellation | Partial: Cancel destination is wrong |
| AC4 — Order completion | Confirmation and cart clearing | Pass |
| AC5 — Invalid data | Special-character validation | Fail: invalid values accepted |

Prioritize blocking empty-cart checkout, validating checkout values, displaying the cart total, and returning to the cart on overview Cancel. Re-run `npm test` after fixes.
