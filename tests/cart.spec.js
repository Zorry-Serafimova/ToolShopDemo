// @ts-check
import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage.js";
import { ProductPage } from "../pages/ProductPage.js";
import { CartPage } from "../pages/CartPage.js";
import { addToCart } from "../helpers/cart.js";
import { PRODUCTS } from "../data/products.js";

test.describe("Cart", () => {
  /** @type {HomePage} */
  let homePage;
  /** @type {ProductPage} */
  let productPage;
  /** @type {CartPage} */
  let cartPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    productPage = new ProductPage(page);
    cartPage = new CartPage(page);
  });

  test("CR-01 Cart shows the added products", async ({ page }) => {
    const items = [
      { name: PRODUCTS.basic, quantity: 3 },
      { name: "Slip Joint Pliers", quantity: 1 },
    ];

    for (const item of items) {
      await addToCart(page, item.name, item.quantity);
    }
    await productPage.nav.goToCart();

    await expect(cartPage.rows).toHaveCount(items.length);
    for (const item of items) {
      await expect(cartPage.row(item.name)).toBeVisible();
      await expect(cartPage.quantityOf(item.name)).toHaveValue(
        String(item.quantity),
      );
    }
  });

  test("CR-02 Totals add up", async ({ page }) => {
    const items = [
      { name: PRODUCTS.basic, quantity: 3 },
      { name: "Slip Joint Pliers", quantity: 1 },
    ];
    for (const item of items) {
      await addToCart(page, item.name, item.quantity);
    }
    await productPage.nav.goToCart();
    await expect(cartPage.rows).toHaveCount(items.length); // wait for the cart first

    let expectedTotal = 0;
    for (const item of items) {
      const price = await cartPage.readAmount(cartPage.priceOf(item.name));
      expect(price).toBeGreaterThan(0); // the price was actually read
      const lineTotal = await cartPage.readAmount(
        cartPage.lineTotalOf(item.name),
      );
      expect(lineTotal).toBeCloseTo(price * item.quantity, 2);
      expectedTotal += lineTotal;
    }
    const total = await cartPage.readAmount(cartPage.cartTotal);
    expect(total).toBeCloseTo(expectedTotal, 2);
  });

  test("CR-03 Change quantity updates the totals", async ({ page }) => {
    const name = PRODUCTS.basic;
    await addToCart(page, name, 2);
    await productPage.nav.goToCart();
    await expect(cartPage.rows).toHaveCount(1);

    await cartPage.updateQuantity(name, 3);

    await expect(cartPage.toast("quantity updated")).toBeVisible();

    const price = await cartPage.readAmount(cartPage.priceOf(name));
    expect(price).toBeGreaterThan(0);
    const lineTotal = await cartPage.readAmount(cartPage.lineTotalOf(name)); //42.45
    await expect
      .poll(() => cartPage.readAmount(cartPage.lineTotalOf(name)))
      .toBeCloseTo(price * 3, 2);
    await expect
      .poll(() => cartPage.readAmount(cartPage.cartTotal))
      .toBeCloseTo(lineTotal, 2);
  });

  test("CR-04 Remove a product", async ({ page }) => {
    const keep = { name: PRODUCTS.basic, quantity: 2 };
    const remove = { name: "Slip Joint Pliers", quantity: 1 };

    await addToCart(page, keep.name, keep.quantity);
    await addToCart(page, remove.name, remove.quantity);

    await productPage.nav.goToCart();
    await expect(cartPage.rows).toHaveCount(2);

    const oldTotal = await cartPage.readAmount(cartPage.cartTotal);
    const removedLineTotal = await cartPage.readAmount(
      cartPage.lineTotalOf(remove.name),
    );

    await cartPage.deleteRow(remove.name);
    await expect(cartPage.toast("Product deleted")).toBeVisible();
    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.row(remove.name)).toHaveCount(0);
    await expect(cartPage.row(keep.name)).toBeVisible();
    await expect
      .poll(() => cartPage.readAmount(cartPage.cartTotal))
      .toBeCloseTo(oldTotal - removedLineTotal, 2);

    await expect(cartPage.nav.cartBadge).toHaveText(String(keep.quantity));
  });

  test("CR-05 Empty cart", async ({ page }) => {
    const items = [
      { name: PRODUCTS.basic, quantity: 2 },
      { name: "Slip Joint Pliers", quantity: 1 },
    ];
    for (const item of items) {
      await addToCart(page, item.name, item.quantity);
    }
    await productPage.nav.goToCart();
    await expect(cartPage.rows).toHaveCount(items.length);

    for (const item of items) {
      await cartPage.deleteRow(item.name);
      await expect(cartPage.row(item.name)).toHaveCount(0);
    }
    await expect(cartPage.rows).toHaveCount(0);
    await expect(cartPage.proceedToCheckoutButton).toBeHidden();
    await expect(cartPage.cartEmptyText).toBeVisible();
    await expect(cartPage.nav.cartLink).toBeHidden();
  });
});
