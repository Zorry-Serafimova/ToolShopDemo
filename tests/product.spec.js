// @ts-check
import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage.js";
import { ProductPage } from "../pages/ProductPage.js";
import { PRODUCTS } from "../data/products.js";
import { PRODUCT_MESSAGES } from "../data/messages.js";
import { registerAndLogin } from "../helpers/account.js";
import { FavoritesPage } from "../pages/FavoritesPage.js";

const TYPED_QUANTITIES = [
  { typed: "0", shown: "1" },
  { typed: "-1", shown: "1" },
  { typed: "99", shown: "99" },
  { typed: "100", shown: "99" },
];

test.describe("Product details", () => {
  /** @type {HomePage} */
  let homePage;
  /** @type {ProductPage} */
  let productPage;
  /** @type {FavoritesPage} */
  let favoritesPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    productPage = new ProductPage(page);
    favoritesPage = new FavoritesPage(page);
    await homePage.goto();
  });

  test("PD-01 Opening a product shows its name and price", async () => {
    const name = await homePage.itemNames.first().innerText();
    const price = await homePage.readAmount(homePage.itemPrices.first());
    await homePage.openProduct(name);
    await expect(productPage.name).toHaveText(name);
    await expect(productPage.price).toHaveText(price.toFixed(2));
  });

  test("PD-02 Add product to cart", async () => {
    await homePage.openProduct(PRODUCTS.basic);
    await expect(productPage.name).toHaveText(PRODUCTS.basic);
    await productPage.addToCart();
    await expect(
      productPage.toast(PRODUCT_MESSAGES.addedToShoppingCart),
    ).toBeVisible();
    await expect(productPage.nav.cartBadge).toHaveText("1");
    await expect(
      productPage.toast(PRODUCT_MESSAGES.addedToShoppingCart),
    ).toBeHidden({
      timeout: 10000,
    });
  });

  test("PD-03 Add a quantity of 3", async () => {
    const product = PRODUCTS.basic;
    await homePage.openProduct(product);
    await expect(productPage.name).toHaveText(product);
    await productPage.setQuantity(3);
    await productPage.addToCart();
    await expect(productPage.toast("added to shopping cart")).toBeVisible();
    await expect(productPage.nav.cartBadge).toHaveText("3");
  });

  for (const { typed, shown } of TYPED_QUANTITIES) {
    test(`PD-04 Typing ${typed} shows ${shown}`, async () => {
      await homePage.openProduct(PRODUCTS.basic);
      await expect(productPage.name).toHaveText(PRODUCTS.basic);
      await productPage.typeQuantity(typed);
      await expect(productPage.quantity).toHaveValue(shown);
    });
  }

  test("PD-04b Typing more than 99 shows the maximum message", async () => {
    await homePage.openProduct(PRODUCTS.basic);
    await expect(productPage.name).toHaveText(PRODUCTS.basic);
    await productPage.typeQuantity("999");
    await expect(productPage.quantity).toHaveValue("99");
    await expect(productPage.toast(PRODUCT_MESSAGES.maxQuantity)).toBeVisible();
  });

  test("PD-05 Out of stock", async ({ page }) => {
    const outOfStock = homePage.cards.filter({
      has: page.getByTestId("out-of-stock"),
    });
    test.skip(
      (await outOfStock.count()) === 0,
      "No product is out of stock on homepage",
    );
    const name = await outOfStock
      .first()
      .getByTestId("product-name")
      .innerText();
    await homePage.openProduct(name);
    await expect(productPage.name).toHaveText(name);
    await expect(productPage.outOfStockMsg).toBeVisible();
    await expect(productPage.increaseQuantityButton).toBeDisabled();
    await expect(productPage.decreaseQuantityButton).toBeDisabled();
    await expect(productPage.addToCartButton).toBeDisabled();
  });

  test("PD-06a Signed out, adding to favorites is unauthorized", async () => {
    await homePage.openProduct(PRODUCTS.basic);
    await expect(productPage.name).toHaveText(PRODUCTS.basic);
    await productPage.addToFavorites();
    await expect(
      productPage.toast(PRODUCT_MESSAGES.favoritesSignedOut),
    ).toBeVisible();
  });

  test("PD-06b Signed in, a favorite appears in the account", async ({
    page,
  }) => {
    await registerAndLogin(page);
    await homePage.goto();
    await homePage.openProduct(PRODUCTS.basic);
    await expect(productPage.name).toHaveText(PRODUCTS.basic);
    await productPage.addToFavorites();
    await expect(
      productPage.toast(PRODUCT_MESSAGES.favoritesAdded),
    ).toBeVisible();
    await favoritesPage.goto();
    await expect(favoritesPage.card(PRODUCTS.basic)).toBeVisible();
  });
});
