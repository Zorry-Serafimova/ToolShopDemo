// helpers/cart.js
// @ts-check
import { expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage.js";
import {ProductPage} from "../pages/ProductPage.js" 
/**
 * Opens a product from the home page and adds it to the cart.
 * @param {import('@playwright/test').Page} page
 * @param {string} name
 * @param {number} quantity
 */
export async function addToCart(page, name, quantity) {
  const homePage = new HomePage(page);
  const productPage = new ProductPage(page);
  await homePage.goto();
  await homePage.openProduct(name);
  await expect(productPage.addToCartButton).toBeEnabled();
  await productPage.setQuantity(quantity);
  await productPage.addToCart();
  await expect(productPage.toast("added to shopping cart")).toBeVisible();
}