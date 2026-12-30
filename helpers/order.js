// @ts-check
import { expect } from "@playwright/test";
import { ProductPage } from "../pages/ProductPage.js";
import { addToCart } from "./cart.js";
import { CartPage } from "../pages/CartPage.js";
import { CheckoutPage } from "../pages/CheckoutPage.js";
import {ADDRESS} from "../data/addresses.js"
import { PAYMENTS } from "../data/payments.js";
import { CHECKOUT_MESSAGES } from "../data/messages.js";
import { PRODUCTS } from "../data/products.js";
/**
 * Adds a product, checks out as the signed-in user, pays with cash, confirms.
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<string>} invoice
 */
export async function placeOrder(page) {
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);
  await addToCart(page, PRODUCTS.basic, 1);
  await productPage.nav.goToCart();
  await expect(cartPage.rows.first()).toBeVisible();
  await cartPage.proceedToCheckout();
  await expect(checkoutPage.alreadySignedInMsg).toBeVisible();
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
  const text = await checkoutPage.thankYouMsg.textContent();
  const invoice = text?.match(/INV-\d+/)?.[0];
  if (!invoice)
    throw new Error("No invoice number in the confirmation message");
  return invoice;
}
