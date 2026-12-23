# SCRUM-101 Checkout Test Execution Report

**Application:** [SauceDemo](https://www.saucedemo.com)  
**Original execution date:** 2026-12-23  
**Automation:** Playwright 1.66.1  
**Original browsers:** Chromium, Firefox, WebKit  
**Current configuration:** Chromium only; Allure reporting

## Latest Chromium-only run

The latest run executed all 14 checkout tests in Chromium: **10 passed and 4 failed**. The failures are application behavior gaps: the cart total is missing, an empty cart can proceed to the overview, invalid characters are accepted, and Cancel from the overview returns to Products.

The run generated the Allure HTML report at `allure-report/index.html`. The report and Playwright run output are generated locally and excluded from Git.

## 1. Executive summary

The original 14 planned scenarios were explored manually and automated in all three configured browsers (42 automated executions). The checkout happy path, order confirmation, required-field messages in Chromium and Firefox, and mobile layout worked. The workflow is **FAIL** against the story because multiple acceptance criteria and business rules are not met.

| Measure | Original cross-browser result |
| --- | ---: |
| Planned scenarios | 14 |
| Manual scenarios explored | 14 |
| Automated executions | 42 |
| Automated passed | 29 |
| Automated failed | 13 |
| Skipped / flaky | 0 / 0 |

The planner agent failed to start because its configured model is unsupported in this environment. The `playwright-test` MCP server also could not start because `npx` was not available to that server process, so script generation, execution, and failure analysis were completed directly with the available browser and Playwright tools. One test setup issue (a missing helper import) was corrected and verified; application failures were not hidden by weakening assertions.

## 2. Manual exploratory results

| Scenario | Result | Observation |
| --- | --- | --- |
| Cart item review and checkout entry | Fail | Item descriptions, quantities, prices, Continue Shopping, and Checkout were present. No cart-level subtotal or total was displayed. |
| Continue shopping | Pass | Returned to Products and preserved the cart. |
| First name required | Pass in Chromium | Empty submission displayed `Error: First Name is required`. |
| Last name required | Pass in Chromium | With only First Name populated, the page displayed `Error: Last Name is required`. |
| Zip/postal code required | Pass in Chromium | With both names populated, the page displayed `Error: Postal Code is required`. |
| Valid order overview | Pass | The two-item example displayed payment/shipping details, item total $39.98, tax $3.20, and total $43.18. |
| Invalid special characters | Fail | First Name `!@#123` and Zip/Postal Code `!!!` were accepted and opened the overview. |
| Cancel from information | Pass | Returned to the cart with its items preserved. |
| Cancel from overview | Fail | Returned to Products instead of the cart; the cart items remained. |
| Empty cart checkout | Fail | Checkout proceeded to an overview with $0.00 totals and an enabled Finish button. The exploratory run canceled without placing an empty order. |
| Finish and Back Home | Pass | Confirmation appeared; the cart was empty on confirmation and after returning home. |
| Logged-out direct checkout | Pass | Direct navigation returned to the login page with an authentication error. |
| Browser Back/Forward | Inconsistent | The interactive browser returned to the information form with blank fields. Chromium automation retained the value in its run; Firefox automation reproduced data loss. |
| Mobile checkout | Pass | At 390 × 844, there was no horizontal overflow and both overview actions were visible. |

Some browser-console requests returned HTTP 401 during exploration. Product images and checkout interactions remained usable; the source and impact of those requests were not determined.

## 3. Automated test results

Test files are in `tests/saucedemo-checkout/`. Each test uses an isolated Playwright page and stable role-based locators where available. The current default command runs these 14 checkout scenarios in Chromium only.

### Initial run and healing

The first Chromium run had **9 passed and 5 failed**. Four failures exposed application behavior gaps; the fifth was a test setup error caused by a missing helper import in the authentication test. The import was corrected, and the authentication test then passed in a targeted Chromium run. No application behavior failures were changed to passing expectations.

The original complete matrix ran all 14 tests in Chromium, Firefox, and WebKit: **29 passed, 13 failed, 0 flaky**. Failure cases were re-run to confirm the WebKit required-name and Firefox Back-navigation observations. A follow-up review also prompted the empty-cart test to accept either an early block or a block before the overview; the application still advanced to the overview in all three browsers.

### Original suite totals

| Suite | Passed | Failed | Main failure |
| --- | ---: | ---: | --- |
| Cart review | 6 | 6 | Cart total absent; empty-cart checkout allowed |
| Checkout information validation | 11 | 4 | Invalid characters accepted; WebKit required-name behavior |
| Order overview and completion | 12 | 3 | Overview Cancel destination in Chromium and Firefox |
| **Total** | **29** | **13** | |

### Original browser totals

| Project | Passed | Failed |
| --- | ---: | ---: |
| Chromium | 10 | 4 |
| Firefox | 9 | 5 |
| WebKit | 10 | 4 |

The required Last Name and Postal Code validations, valid overview totals, confirmation/cart clearing, information-page cancellation, authentication redirect, and mobile layout passed across the original configured projects. The WebKit empty-first-name test instead returned to Products rather than showing the required-field error. Firefox also lost checkout form values when navigating Back from the overview. The overview Cancel test returned to Products in Chromium and Firefox; WebKit returned to the cart.

Screenshots from the original run are preserved locally under `test-evidence/saucedemo-checkout/`. They are not present in the destination repository.

## 4. Defects log

These QA identifiers are local report identifiers; no issue tracker entries were created.

### QA-01 — Cart does not display a calculated total

- **Severity:** Medium
- **Acceptance criterion:** AC1
- **Steps:** Log in, add the Backpack and Bike Light, and open the cart.
- **Expected:** The cart shows a calculated total of $39.98.
- **Actual:** Product details, quantities, and prices are shown, but no subtotal or total is present.
- **Browsers:** Chromium, Firefox, WebKit.
- **Evidence (local):** `test-evidence/saucedemo-checkout/cart-review.png`

### QA-02 — Invalid checkout characters are accepted

- **Severity:** Medium
- **Acceptance criterion:** AC5
- **Steps:** On checkout information, enter First Name `!@#123`, Last Name `Tester`, Zip/Postal Code `!!!`, then choose Continue.
- **Expected:** A validation error is shown and checkout remains on the information page.
- **Actual:** Checkout advances to the overview without an error.
- **Browsers:** Chromium, Firefox, WebKit.
- **Evidence (local):** `test-evidence/saucedemo-checkout/invalid-checkout-data.png`

### QA-03 — Empty cart can proceed to an order overview

- **Severity:** High
- **Business rule:** Cart cannot be empty when proceeding to checkout.
- **Steps:** With an empty cart, choose Checkout, fill all required information, and choose Continue.
- **Expected:** The application blocks checkout while the cart is empty.
- **Actual:** Checkout reaches an overview with $0.00 totals and an enabled Finish button. No empty order was submitted.
- **Browsers:** Chromium, Firefox, WebKit.
- **Evidence (local):** `test-evidence/saucedemo-checkout/empty-cart-checkout.png`

### QA-04 — Overview Cancel does not consistently return to the cart

- **Severity:** Medium
- **Acceptance criterion / business rule:** AC3; users can cancel and return to the cart.
- **Steps:** Proceed to Checkout: Overview and choose Cancel.
- **Expected:** The cart is shown with its items preserved.
- **Actual:** Chromium and Firefox return to Products (items remain in the cart); WebKit returns to the cart.
- **Evidence (local):** `test-evidence/saucedemo-checkout/overview-cancel.png`

### QA-05 — WebKit does not show the required First Name error

- **Severity:** Medium
- **Acceptance criterion:** AC2
- **Steps:** In WebKit, proceed to checkout information with an item in the cart, leave all fields blank, and choose Continue.
- **Expected:** Remain on checkout information and show `Error: First Name is required`.
- **Actual:** The browser returns to Products without showing the expected validation message.
- **Browsers:** Reproduced in WebKit automation; Chromium and Firefox passed this check.
- **Evidence (local):** `test-evidence/saucedemo-checkout/webkit-required-name.png`

### QA-06 — Firefox loses checkout information on browser Back

- **Severity:** Low; navigation robustness observation, not an explicit acceptance criterion.
- **Steps:** Enter valid checkout details, continue to the overview, then use browser Back.
- **Expected:** The test plan checks that entered information is retained.
- **Actual:** Firefox returns to the information page with First Name blank. Chromium automation retained the value; the interactive browser check also showed blank fields.
- **Browsers:** Reproduced in Firefox automation; behavior differed by browser and execution method.
- **Evidence (local):** `test-evidence/saucedemo-checkout/firefox-back-navigation.png`

## 5. Acceptance-criteria coverage

| Criterion | Manual coverage | Automated coverage | Status |
| --- | --- | --- | --- |
| AC1 — Cart review | Item details, navigation, and total checked | Cart details and total asserted | Partial: total missing on cart |
| AC2 — Required checkout information | All required fields exercised | First, last, and postal validations tested | Partial: WebKit first-name flow fails |
| AC3 — Order overview | Summary, payment/shipping, totals, cancellation checked | Summary, totals, and Cancel tested | Partial: Cancel destination varies by browser |
| AC4 — Order completion | Confirmation, Back Home, and cart clearing checked | Confirmation and cart clearing tested | Pass |
| AC5 — Invalid data | Special characters tested | Invalid input asserted in all projects | Fail: invalid values accepted |

Business-rule coverage additionally found that logged-out access is blocked and completed orders clear the cart, while an empty cart can proceed to the overview. Mobile layout was checked at 390 × 844; broader device and assistive-technology coverage remains outstanding.

## 6. Summary and recommendations

The normal two-item checkout and order completion work, but the product does not meet the stated checkout contract. Prioritize blocking empty-cart checkout, validating checkout values, and displaying the cart total. Then make overview cancellation and required-field behavior consistent across browsers. Investigate browser Back form-state behavior separately because results differed by browser and execution method.

Re-run the Chromium-only suite after the application fixes. Investigate the HTTP 401 console requests if they persist or affect other assets. The Markdown report and generated Playwright output are kept in separate directories so test runs do not erase the report. Allure and Playwright HTML output remain local and ignored by Git.
