//@ts-check
import { BasePage } from "./BasePage.js";

export class CartPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.url = /checkout/;
    this.rows = page
      .getByRole("row")
      .filter({ has: page.getByTestId("product-title") });
    this.itemNames = page.getByTestId("product-title");
    this.itemPrices = page.getByTestId("product-price");
    this.itemQuantities = page.getByTestId("product-quantity");
    this.proceedToCheckoutButton = page.getByRole("button", {
      name: "Proceed to checkout",
    });
    this.continueShoppingButton = page.getByRole("button", {
      name: "Continue Shopping",
    });
    this.cartTotal = page.getByTestId("cart-total");
    this.lineTotal = page.getByTestId("line-price");
    this.cartEmptyText = page.getByText("The cart is empty. Nothing to");
  }
  /** @param {string} name */
  row(name) {
    return this.rows.filter({ hasText: name });
  }

  /** @param {string} name */
  quantityOf(name) {
    return this.row(name).getByTestId("product-quantity");
  }

  /** @param {string} name */
  priceOf(name) {
    return this.row(name).getByTestId("product-price");
  }

  /** @param {string} name */
  lineTotalOf(name) {
    return this.row(name).getByTestId("line-price");
  }

  /**
   * @param {string} name
   * @param {number} quantity
   */
  async updateQuantity(name, quantity) {
    await this.quantityOf(name).fill(String(quantity));
    await this.quantityOf(name).blur();
  }

  /** @param {string} name */
  async deleteRow(name) {
    await this.row(name).locator("a.btn-danger").click();
  }

  async proceedToCheckout() {
    this.proceedToCheckoutButton.click();
  }


}
