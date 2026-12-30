// @ts-check
import { test, expect } from "@playwright/test";
import { RegisterPage } from "../pages/RegisterPage.js";
import { LoginPage } from "../pages/LoginPage.js";
import { AccountPage } from "../pages/AccountPage.js";
import { ProfilePage } from "../pages/ProfilePage.js";
import { registerAndLogin } from "../helpers/account.js";
import { FavoritesPage } from "../pages/FavoritesPage.js";
import { HomePage } from "../pages/HomePage.js";
import { ProductPage } from "../pages/ProductPage.js";
import { placeOrder } from "../helpers/order.js";
import { CheckoutPage } from "../pages/CheckoutPage.js";
import { InvoicePage } from "../pages/InvoicePage.js";
import { InvoiceDetailsPage } from "../pages/InvoiceDetailsPage.js";
import { PRODUCTS } from "../data/products.js";

test.describe("Account tests", () => {
  /** @type {RegisterPage} */
  let registerPage;
  /** @type {LoginPage} */
  let loginPage;
  /** @type {AccountPage} */
  let accountPage;
  /** @type {ProfilePage} */
  let profilePage;
  /** @type {FavoritesPage} */
  let favoritesPage;
  /** @type {HomePage} */
  let homePage;
  /** @type {ProductPage} */
  let productPage;
  /** @type {CheckoutPage} */
  let checkoutPage;
  /** @type {InvoicePage} */
  let invoicePage;
  /** @type {InvoiceDetailsPage} */
  let invoiceDetailsPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    loginPage = new LoginPage(page);
    accountPage = new AccountPage(page);
    profilePage = new ProfilePage(page);
    favoritesPage = new FavoritesPage(page);
    homePage = new HomePage(page);
    productPage = new ProductPage(page);
    checkoutPage = new CheckoutPage(page);
    invoiceDetailsPage = new InvoiceDetailsPage(page);
    invoicePage = new InvoicePage(page);
  });

  test("AC-05 Profile change is kept after a reload", async ({ page }) => {
    const user = await registerAndLogin(page);
    await profilePage.goto();
    await expect(profilePage.phone).toHaveValue(user.phone);
    await profilePage.updatePhone("3456549876");
    await expect(
      profilePage.toast("profile is successfully updated"),
    ).toBeVisible();

    await page.reload();
    await expect(profilePage.title).toBeVisible();
    await expect(profilePage.phone).not.toBeEmpty();
    await expect(profilePage.phone).toHaveValue("3456549876");
  });

  test("AC-04 Removing a favorite takes it off the list", async ({ page }) => {
    await registerAndLogin(page);
    const product = "Claw Hammer with Shock Reduction Grip";
    await homePage.goto();
    await homePage.openProduct(product);
    await productPage.addToFavorites();
    await expect(productPage.toast("added to your favorites")).toBeVisible();

    await favoritesPage.goto();
    await expect(favoritesPage.card(product)).toBeVisible();
    await favoritesPage.removeFavorite(product);
    await expect(favoritesPage.card(product)).not.toBeVisible();
    await expect(favoritesPage.emptyMessage).toBeVisible();
  });

  test("AC-03 A user can't open another user's invoice", async ({ page }) => {
    test.slow();

    // User A: an order and its invoice URL
    await registerAndLogin(page);
    const invoice = await placeOrder(page);
    await checkoutPage.nav.myInvoices();
    await expect(page).toHaveURL(invoicePage.url);
    await invoicePage.openInvoice(invoice);
    await expect(invoiceDetailsPage.generalInfoHeading).toBeVisible();
    await expect(invoiceDetailsPage.productsHeading).toBeVisible();
    await expect(invoiceDetailsPage.invoiceNumber).toHaveValue(invoice);
    await expect(invoiceDetailsPage.productRow(PRODUCTS.basic)).toBeVisible();
    const invoiceURL = page.url();
   await invoiceDetailsPage.nav.signOut();
    await expect(loginPage.loginButton).toBeVisible();

    // User B tries A's invoice
    await registerAndLogin(page);
    const invoiceId = invoiceURL.split("/").pop();
    const response = page.waitForResponse(
      (r) =>
        r.url() ===
          `https://api.practicesoftwaretesting.com/invoices/${invoiceId}` &&
        r.request().method() === "GET",
    ); // listen first*/
    await page.goto(invoiceURL);
    const res = await response;
    expect(res.status()).toBe(404); // the server refuses
    await expect(invoiceDetailsPage.invoiceNumber).toBeHidden(); // nothing leaks on screen
    await expect(invoiceDetailsPage.invoiceNotExists).toBeVisible(); // what the user sees
  });
});
