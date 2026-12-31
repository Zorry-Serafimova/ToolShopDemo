# Toolshop – Playwright Test Automation

End-to-end UI tests for [Practice Software Testing – Toolshop](https://practicesoftwaretesting.com/), a demo hardware shop built for testing practice, written with **Playwright** and **JavaScript** using the **Page Object Model**.

The suite covers the whole site: registration and sign-in, the product catalogue, the cart, a four-step checkout with five payment methods, the customer account (invoices, favorites, profile), the contact form and the navigation menus. It runs in Chromium, Firefox and WebKit (npm run test:all); the everyday npm test uses Chromium only, for speed.

## 279 tests in 9 files

## What's tested

| Area                   | IDs | Spec                                | What's covered                                                                                                                                                                                               |
| ---------------------- | --- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sign in & registration | AU  | `register.spec.js`, `login.spec.js` | registering a new user, required fields, password rules (one test per weak password), the address lookup, wrong passwords, **account lock after 3 failed attempts**                                          |
| Catalogue              | CT  | `catalogue.spec.js`                 | search (checked against the search API response), filters, sorting, pagination                                                                                                                               |
| Product details        | PD  | `product.spec.js`                   | product page, quantity, add to cart with confirmation                                                                                                                                                        |
| Cart                   | CR  | `cart.spec.js`                      | items, quantities, line totals and cart total, changing quantities, removing items, empty cart                                                                                                               |
| Checkout               | CK  | `checkout.spec.js`                  | the sign-in step, billing address validation, **every payment method** (one test per method), invalid credit cards, order confirmation with invoice number, a full end-to-end journey from search to invoice |
| Account                | AC  | `account.spec.js`                   | profile changes kept after a reload, removing a favorite, **privacy: a user can't open another user's invoice** (checked at the API: the server answers 404)                                                 |
| Contact form           | CF  | `contact.spec.js`                   | sending a message, each required field (one test per field), the 50-character minimum tested at the boundary (49 rejected, 50 accepted)                                                                      |
| Navigation             | NV  | `navigation.spec.js`                | every main menu and category link (URL, tab title, heading), the user menu when signed in, account pages redirecting to login when signed out                                                                |

Each test name starts with its ID from the test plan (e.g. `CK-07 End to end: search, filter, buy two products`), so the HTML report lines up with the plan.

### Known site bugs, documented as tests

Two tests describe how the site **should** behave and are marked with `test.fail()`, so the suite stays green while the bugs exist, and flags them when they're fixed:

| ID    | Bug                                                                                                     |
| ----- | ------------------------------------------------------------------------------------------------------- |
| CK-08 | After a successful payment check, choosing a different payment method doesn't clear the success message |
| CK-09 | A numeric card holder name shows a red border but no error message                                      |

Each was verified to fail on the line that shows the bug, not for some other reason.

---

## Project structure

```
├── data/                       # test data and expected results
│   ├── users.js                # demo accounts, newUser() for unique new customers
│   ├── addresses.js            # the address the postcode lookup completes
│   ├── payments.js             # one entry per payment method, with its fields
│   ├── products.js             # product names shared by many tests
│   ├── contact.js              # a valid contact message, the subject labels
│   ├── navigation.js           # menu links with their expected URL, title and heading
|   ├── sortOptions.js          # all the sort options
│   └── messages.js             # expected error and success messages
├── helpers/                    # journeys used by several spec files
│   ├── cart.js                 # addToCart(page, name, quantity)
│   ├── account.js              # registerAndLogin(page, user?) → the user
│   ├── order.js                # placeOrder(page) → the invoice number
│   └── patterns.js             # shared regex parts (the 26-character ids)
├── pages/                      # page objects
│   ├── BasePage.js             # title, toasts, the navbar: inherited by every page
│   ├── components/
│   │   ├── NavBar.js           # menus, cart, sign out, openLink() for data-driven tests
|   |   ├── Pagination.js       # page navigation
│   │   └── Filters.js          # category and brand checkboxes
│   ├── HomePage.js, ProductPage.js, CartPage.js, CheckoutPage.js
│   ├── LoginPage.js, RegisterPage.js
│   ├── InvoicePage.js, InvoiceDetailsPage.js
│   └── ProfilePage.js, FavoritesPage.js, ContactPage.js, AccountPage.js
├── tests/                      # one spec file per area
├── playwright.config.js
└── jsconfig.json               # type checking and autocomplete for // @ts-check
```

### Design

- **Page objects know how, tests decide what.** Page objects hold locators and actions; the data files hold the values; the specs hold the steps and the assertions.
- **Fill methods take one object and fill only the fields it contains**, so the same method serves valid data, data with one field broken (`{ ...ADDRESS, city: "" }`) and single-field changes.
- **Data-driven tests** loop over data files: one test per payment method, weak password, required field and menu link, each named after its data row.
- **Typed with JSDoc** and `// @ts-check`, including `@typedef`s that say which fields are required and which are optional.
- **Each test creates what it checks.** Tests that store data (orders, favorites, profile changes) register their own user with a unique email and name. Shared demo accounts are only used for tests that look around without changing anything or failing a login.

---

## Getting started

node: v24.22.1, https://github.com/Zorry-Serafimova/ToolShopDemo

```bash
git clone https://github.com/Zorry-Serafimova/ToolShopDemo
cd ToolShopDemo
npm install
npx playwright install
```

---

## Running the tests

```bash
"test": "playwright test --project=chromium",
"test:all": "playwright test"
```

Other useful commands:

```bash
npx playwright test                              # everything, all three browsers
npx playwright test checkout                     # one spec file
npx playwright test -g "CK-07"                   # one test by its ID
npx playwright test --project=chromium           # one browser
npx playwright test --ui                         # UI mode: step through tests, see snapshots
npx playwright test --last-failed                # rerun only what failed
npx playwright show-report                       # the HTML report of the last run
```

---

## Configuration

Key settings in `playwright.config.js`:

| Setting           | Value                                 | Why                                                                                |
| ----------------- | ------------------------------------- | ---------------------------------------------------------------------------------- |
| `baseURL`         | `https://practicesoftwaretesting.com` | tests use short paths like `/contact`                                              |
| `testIdAttribute` | `data-test`                           | the site's test ids, used by `getByTestId()`                                       |
| `workers`         | 2                                     | the site is public and shared; more parallel tests made it slow                    |
| `retries`         | 1                                     | covers the occasional slow response; retried tests show as **flaky** in the report |
| `expect.timeout`  | 10 seconds                            | the site slows down under load                                                     |
| `trace`           | `on-first-retry`                      | a trace of every retried test, for debugging                                       |

---

## Known site behaviour

The Toolshop is a public demo shared by many people, which shapes how the tests are written:

- **The database resets every hour.** Products and accounts may be missing for a few minutes on the hour, so avoid starting a full run between :00 and :05. Users created by the tests are wiped at the reset, which is why each test registers its own.
- **Stock changes.** Products sell out (the site has live shop activity), so product names used by many tests live in `data/products.js`, and `addToCart` fails with a clear "out of stock" message.
- **Three wrong passwords lock an account**, so failed-login tests never use the shared demo accounts.
- **The address lookup** fills in street, city and state from the postal code and house number. The tests let it, and wait for its network response, instead of typing over it.
- **The page is pre-rendered**, and the app takes over a moment later. Forms wait until the page is ready before typing, so input isn't lost.

---

## Tech stack

- [Playwright Test](https://playwright.dev/) 1.65.2
- JavaScript (ES modules) with JSDoc types and `// @ts-check`
- Node.js 24.22.1

Built by Zorry with Claude's help as Playwright practice
