//@ts-check
import { expect } from "@playwright/test";
import { BasePage } from "./BasePage.js";

export class ProductPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.url = /\/product\//;
    this.name = page.getByTestId("product-name");
    this.price = page.getByTestId("unit-price");
    this.quantity = page.getByTestId("quantity");
    this.addToCartButton = page.getByTestId("add-to-cart");
    this.addToFavoritesButton = page.getByTestId("add-to-favorites");
    this.addToCompare = page.getByTestId("add-to-compare");
    this.outOfStockMsg = page.getByTestId("out-of-stock");
    this.increaseQuantityButton = page.getByTestId("increase-quantity");
    this.decreaseQuantityButton = page.getByTestId("decrease-quantity");
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  priceAsString(){
    return String(this.price);
  }

  async addToFavorites() {
    await this.addToFavoritesButton.click();
  }

  /** @param {number} n */
  async setQuantity(n) {
    for (let i = 1; i < n; i++) {
      await this.increaseQuantityButton.click();
    }
    await expect(this.quantity).toHaveValue(String(n));
  }

  /** @param {string} text */
  async typeQuantity(text) {
    await this.quantity.fill(text);
    await this.quantity.blur();
  }
}
/*
cannot enter 0 or negative, stays at 1, with the 99999 it stops you at 99, saying you can max order 99 of product (alert like the add to cart
) "you can order at most 99"
 homepage - outof stock label out-of-stock data-test
 out of stock message atc disabled, quantity + and - disabled

 signed out - favorites - unathorized, cannot add product to your favorite list.
*/