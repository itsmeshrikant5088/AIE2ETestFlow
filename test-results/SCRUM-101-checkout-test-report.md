# SCRUM-101 Checkout Test Execution Report

**Application:** [SauceDemo](https://www.saucedemo.com)  
**Original execution date:** 2026-12-23  
**Automation:** Playwright 1.66.1  
**Original browsers:** Chromium, Firefox, WebKit  
**Current configuration:** Chromium only; Allure reporting

## Latest Chromium-only run

The final rerun executed all 14 checkout tests in Chromium: **10 passed and 4 failed**. The remaining failures are reproducible application behavior gaps: the cart total is missing, an empty cart can proceed to the overview, invalid characters are accepted, and Cancel from the overview returns to Products.

The initial rerun had 9 passed and 5 failed. The additional failure asserted that browser Back must retain checkout form values, although the plan only required observing whether those values were retained. Manual and automated checks confirmed that the fields clear while the cart remains intact. The test was corrected to assert Back/Forward navigation and cart preservation; the targeted test passed. Field clearing is recorded as an observation, not an acceptance-criteria failure.

The requested healer agent could not start because its configured model is unsupported in this environment. Direct failure triage confirmed the four remaining failures are product behavior; their assertions were not weakened. The final run generated the Allure HTML report at `allure-report/index.html`; generated report and Playwright output are local and excluded from Git.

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

The planner and healer agents could not start because their configured models are unsupported in this environment. The `playwright-test` MCP server also could not start because `npx` was not available to that server process. The existing 14-test suite was reused; execution and failure analysis were completed directly with the available browser and Playwright tools. No application failures were hidden by weakening assertions.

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
| Browser Back/Forward | Pass for navigation/cart; observation recorded | Back returned to the information form and Forward restored the overview with cart contents intact. Checkout fields were blank after Back in both the interactive browser and Chromium automation. Field retention is not an acceptance criterion. |
| Mobile checkout | Pass | At 390 × 844, the one-item overview had no horizontal overflow and both Cancel and Finish were visible. |

During this rerun, Continue Shopping returned to Products and preserved the cart, and Cancel from checkout information returned to the cart with its item intact.

Some browser-console requests returned HTTP 401 during exploration. Product images and checkout interactions remained usable; the source and impact of those requests were not determined.

## 3. Automated test results

Test files are in `tests/saucedemo-checkout/`. Each test uses an isolated Playwright page and stable role-based locators where available. The current default command runs these 14 checkout scenarios in Chromium only.

### Current rerun and one-time healing attempt

The initial rerun had **9 passed and 5 failed**. Four failures exposed application behavior gaps; the fifth came from the browser-history test requiring form values to persist, although the plan says to observe whether they persist. The healer agent failed to start because its configured model is unsupported. Direct review confirmed that the form fields clear but the cart remains intact. The assertion was narrowed to navigation and cart preservation, without asserting that cleared values should be retained; the targeted test passed. The final full run had **10 passed and 4 failed**. The four remaining failures are unchanged product defects.

The earlier baseline run had 9 passed and 5 failed, including a missing helper import in the authentication test; that import was corrected and the authentication test passed in a targeted run. That historical setup issue is not present in the current rerun.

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

### QA-06 — Checkout fields clear on browser Back (observation)

- **Severity:** Low; robustness observation, not an explicit acceptance criterion.
- **Steps:** Enter valid checkout details, continue to the overview, then use browser Back.
- **Expected:** The updated test plan requires navigation to the information page and cart preservation; retaining field values is not specified.
- **Actual:** In the current Chromium manual and automated checks, the information page returns with fields blank while cart contents remain. Earlier cross-browser runs also observed cleared values in Firefox.
- **Browsers:** Chromium (current manual and automated rerun); Firefox (earlier run).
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

The normal two-item checkout and order completion work, but the product does not meet the stated checkout contract. Prioritize blocking empty-cart checkout, validating checkout values, and displaying the cart total. Then make overview cancellation and required-field behavior consistent across browsers. Browser Back clears checkout fields while preserving the cart; this was observed but is not treated as an acceptance-criteria failure.

Re-run the Chromium-only suite after the application fixes. Investigate the HTTP 401 console requests if they persist or affect other assets. The Markdown report and generated Playwright output are kept in separate directories so test runs do not erase the report. Allure and Playwright HTML output remain local and ignored by Git.
