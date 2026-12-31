// @ts-check
import { test, expect } from "@playwright/test";
import { ProductPage } from "../pages/ProductPage.js";
import { CartPage } from "../pages/CartPage.js";
import { CheckoutPage } from "../pages/CheckoutPage.js";
import { LoginPage } from "../pages/LoginPage.js";
import { USERS } from "../data/users.js";
import { addToCart } from "../helpers/cart.js";
import { ADDRESS } from "../data/addresses.js";
import { CHECKOUT_MESSAGES } from "../data/messages.js";
import { PAYMENTS } from "../data/payments.js";
import { CHECKOUT_ERROR_MESSAGES } from "../data/messages.js";
import { newUser } from "../data/users.js";
import { RegisterPage } from "../pages/RegisterPage.js";
import { AccountPage } from "../pages/AccountPage.js";
import { HomePage } from "../pages/HomePage.js";
import { InvoiceDetailsPage } from "../pages/InvoiceDetailsPage.js";
import { InvoicePage } from "../pages/InvoicePage.js";
import { registerAndLogin } from "../helpers/account.js";
import { PRODUCTS } from "../data/products.js";

test.describe("Checkout", () => {
  /** @type {ProductPage} */
  let productPage;
  /** @type {CartPage} */
  let cartPage;
  /** @type {CheckoutPage} */
  let checkoutPage;
  /** @type {LoginPage} */
  let loginPage;
  /** @type {RegisterPage} */
  let registerPage;
  /** @type {AccountPage} */
  let accountPage;
  /** @type {HomePage} */
  let homePage;
  /** @type {InvoiceDetailsPage} */
  let invoiceDetailsPage;
  /** @type {InvoicePage} */
  let invoicePage;

  const BAD_CARDS = [
    {
      name: "too short number",
      card: { cardNumber: "1234" },
      error: CHECKOUT_ERROR_MESSAGES.invalidCard,
    },
    {
      name: "expired date",
      card: { expiration: "12/2020" },
      error: CHECKOUT_ERROR_MESSAGES.expired,
    },
    {
      name: "invalid date format",
      card: { expiration: "13/2030" },
      error: CHECKOUT_ERROR_MESSAGES.invalidDateFormat,
    },
    {
      name: "cvv too short",
      card: { cvv: "12" },
      error: CHECKOUT_ERROR_MESSAGES.cvv,
    },
  ];

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    productPage = new ProductPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);
    registerPage = new RegisterPage(page);
    accountPage = new AccountPage(page);
    homePage = new HomePage(page);
    invoiceDetailsPage = new InvoiceDetailsPage(page);
    invoicePage = new InvoicePage(page);
  });

  /**
   * Signs in, adds a product, and goes through the checkout to the billing address step.
   * @param {import('@playwright/test').Page} page
   */
  async function goToBillingStep(page) {
    await loginPage.loginAs();
    await addToCart(page, PRODUCTS.basic, 1);
    await productPage.nav.goToCart();
    await cartPage.proceedToCheckout();

    await expect(checkoutPage.alreadySignedInMsg).toContainText(
      USERS.customer2.name,
    );
    await checkoutPage.proceedSignedIn();
    await expect(checkoutPage.billingHeading).toBeVisible();
  }

  /**
   * goes to billing, fills address, check payment heading
   * @param {import('@playwright/test').Page} page
   */
  async function goToPaymentStep(page) {
    await goToBillingStep(page);
    await checkoutPage.fillAddress(ADDRESS);
    await expect(checkoutPage.proceedBillingButton).toBeEnabled();
    await checkoutPage.proceedFromBilling();
    await expect(checkoutPage.paymentHeading).toBeVisible();
  }

  test("CK-01 Proceeding from the cart opens the sign-in step", async ({
    page,
  }) => {
    await addToCart(page, PRODUCTS.basic, 1);
    await productPage.nav.goToCart();
    await cartPage.proceedToCheckout();

    await expect(checkoutPage.loginHeading).toBeVisible();
  });

  test("CK-02 A signed-in customer can proceed", async ({ page }) => {
    await loginPage.loginAs();
    await addToCart(page, PRODUCTS.basic, 1);
    await productPage.nav.goToCart();
    await cartPage.proceedToCheckout();

    await expect(checkoutPage.alreadySignedInMsg).toContainText(
      USERS.customer2.name,
    );
    await checkoutPage.proceedSignedIn();
    await expect(checkoutPage.billingHeading).toBeVisible();
  });

  test("CK-03a Billing step blocks checkout when city is empty", async ({
    page,
  }) => {
    await goToBillingStep(page);
    await checkoutPage.fillAddress({ ...ADDRESS, city: "" });
    await expect(checkoutPage.proceedBillingButton).toBeDisabled();
  });

  test("CK-03b Billing step lets you proceed with a full address", async ({
    page,
  }) => {
    await goToBillingStep(page);
    await checkoutPage.fillAddress(ADDRESS);
    await expect(checkoutPage.proceedBillingButton).toBeEnabled();
    await checkoutPage.proceedFromBilling();
    await expect(checkoutPage.paymentHeading).toBeVisible();
  });

  for (const payment of Object.values(PAYMENTS)) {
    test(`CK-04 Pays with ${payment.method}`, async ({ page }) => {
      await goToPaymentStep(page);
      await checkoutPage.fillPayment(payment);
      await checkoutPage.checkPayment();
      await expect(checkoutPage.paymentSuccessMsg).toHaveText(
        CHECKOUT_MESSAGES.paymentSuccess,
      );
    });
  }

  test("CK-06 Confirms the order and shows an invoice number", async ({
    page,
  }) => {
    await goToPaymentStep(page);
    await checkoutPage.fillPayment(PAYMENTS.cashOnDelivery);
    await checkoutPage.checkPayment();
    await checkoutPage.confirmOrder();
    await expect(checkoutPage.thankYouMsg).toContainText(/INV-\d+/);
  });

  test("CK-08 Changing the payment method clears the success message", async ({
    page,
  }) => {
    test.fail(
      true,
      "Known bug: success message stays after changing payment method",
    );

    await goToPaymentStep(page);
    await checkoutPage.fillPayment(PAYMENTS.cashOnDelivery);
    await checkoutPage.checkPayment();
    await checkoutPage.choosePayment(PAYMENTS.bankTransfer.method);
    await expect(checkoutPage.paymentSuccessMsg).toBeHidden({ timeout: 2000 });
  });

  for (const { name, card, error } of BAD_CARDS) {
    test(`CK-05 Rejects credit card with ${name}`, async ({ page }) => {
      await goToPaymentStep(page);
      await checkoutPage.fillPayment({ ...PAYMENTS.creditCard, ...card });
      await expect(page.getByText(error)).toBeVisible();
      await expect(checkoutPage.finishButton).toBeDisabled();
    });
  }

  test("CK-09 Invalid card holder name shows a message", async ({ page }) => {
    test.fail(
      true,
      "Known bug: red border but no error message for a numeric holder name",
    );
    await goToPaymentStep(page);
    await checkoutPage.fillPayment({
      ...PAYMENTS.creditCard,
      holderName: "123",
    });
    await expect(checkoutPage.holderNameError()).toBeVisible();
    await expect(checkoutPage.holderNameError()).not.toBeEmpty({
      timeout: 2000,
    });
  });

  test("CK-07 End to end: search, filter, buy two products", async ({
    page,
  }) => {
    test.slow();
    // 1. Account
    const user = await registerAndLogin(page);

    // 2. Product A: search + filter
    await accountPage.nav.goHome();
    await homePage.search("pliers");
    await expect(homePage.searchCaption).toContainText("pliers");
    await expect(homePage.itemNames.first()).toContainText(/pliers/i);
    await homePage.filters.brand("MightyCraft Hardware").check();
    await expect(
      homePage.itemNames.filter({ hasText: PRODUCTS.basic }),
    ).toBeHidden();
    await expect(
      homePage.itemNames.filter({ hasText: "Slip Joint Pliers" }),
    ).toBeVisible(); // the one you open

    await homePage.openProduct("Slip Joint Pliers");
    await productPage.addToCart();
    await expect(productPage.toast("added to shopping cart")).toBeVisible();

    // 3. Product B: quantity 2
    await productPage.nav.goHome();
    await expect(homePage.itemNames.first()).toBeVisible();
    await homePage.search("hammer");
    await expect(homePage.searchCaption).toContainText("hammer");
    await expect(homePage.itemNames.first()).toContainText(/hammer/i);
    await homePage.openProduct("Claw Hammer with Shock Reduction Grip");
    await productPage.setQuantity(2);
    await productPage.addToCart();
    await expect(productPage.toast("added to shopping cart")).toBeVisible();

    // 4. Cart
    await productPage.nav.goToCart();
    await expect(cartPage.rows).toHaveCount(2);
    await expect(
      cartPage.quantityOf("Claw Hammer with Shock Reduction Grip"),
    ).toHaveValue("2");
    const cartTotal = await cartPage.readAmount(cartPage.cartTotal);

    // 5. Checkout
    await cartPage.proceedToCheckout();
    await expect(checkoutPage.alreadySignedInMsg).toContainText(user.firstName);
    await checkoutPage.proceedSignedIn();
    await expect(checkoutPage.billingHeading).toBeVisible();
    await checkoutPage.fillAddress(ADDRESS);
    await expect(checkoutPage.proceedBillingButton).toBeEnabled();
    await checkoutPage.proceedFromBilling();
    await expect(checkoutPage.paymentHeading).toBeVisible();
    await checkoutPage.fillPayment(PAYMENTS.cashOnDelivery);
    await checkoutPage.checkPayment();
    await expect(checkoutPage.paymentSuccessMsg).toHaveText(
      CHECKOUT_MESSAGES.paymentSuccess,
    );
    await checkoutPage.confirmOrder();
    await expect(checkoutPage.thankYouMsg).toContainText(/INV-\d+/);

    // 6. Confirmation
    const text = await checkoutPage.thankYouMsg.textContent();
    const invoice = text?.match(/INV-\d+/)?.[0];
    if (!invoice)
      throw new Error("No invoice number in the confirmation message");

    // 7. Invoice
    await checkoutPage.nav.myInvoices();
    await expect(page).toHaveURL(invoicePage.url);
    await invoicePage.openInvoice(invoice);
    await expect(invoiceDetailsPage.generalInfoHeading).toBeVisible();
    await expect(invoiceDetailsPage.productsHeading).toBeVisible();
    await expect(invoiceDetailsPage.invoiceNumber).toHaveValue(invoice);
    await expect(invoiceDetailsPage.productRows).toHaveCount(2);
    await expect(
      invoiceDetailsPage.productRow("Slip Joint Pliers"),
    ).toBeVisible();
    await expect(
      invoiceDetailsPage.productRow("Claw Hammer with Shock Reduction Grip"),
    ).toBeVisible();
    await expect(
      invoiceDetailsPage.quantityOf("Claw Hammer with Shock Reduction Grip"),
    ).toHaveText('2');
    expect(await invoiceDetailsPage.readAmount(invoiceDetailsPage.total)).toBeCloseTo(
      cartTotal,
      2,
    );
  });
});
