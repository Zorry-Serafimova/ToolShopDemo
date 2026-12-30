// @ts-check
import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage.js";
import { ProductPage } from "../pages/ProductPage.js";
import { CATALOGUE_MESSAGES } from "../data/messages.js";

const SEARCH_TERMS = ["hammer", "saw", "drill"];

test.describe("Catalogue", () => {
  /** @type {HomePage} */
  let homePage;
  /** @type {ProductPage} */
  let productPage;

  /** @param {import('@playwright/test').Response} r */
  const isProductsQuery = (r) =>
    new URL(r.url()).pathname === "/products" &&
    r.request().method() === "QUERY";

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    productPage = new ProductPage(page);

    await homePage.goto();
  });

  test("CT-01 Products are shown", async () => {
    await expect(homePage.itemNames).not.toHaveCount(0);
  });

  test("CT-02 Search shows only matching products", async ({ page }) => {
    const response = page.waitForResponse(
      (r) =>
        r.url().includes("/products/search") &&
        r.request().method() === "QUERY",
    );
    await homePage.search("pliers");
    const body = await (await response).json();

    await expect(homePage.searchCaption).toContainText("pliers");
    await expect(homePage.itemNames.first()).toContainText(/pliers/i);
    const names = await homePage.itemNames.allTextContents();
    for (const name of names) {
      expect(name.toLowerCase()).toContain("pliers");
    }
  });

  test("CT-03 Search with no results", async () => {
    await homePage.search("zzqxj-no-such-product");
    await expect(homePage.searchCaption).toContainText("zzqxj-no-such-product");
    await expect(homePage.noSearchResults).toHaveText(
      CATALOGUE_MESSAGES.noResults,
    );
    await expect(homePage.cards).toHaveCount(0);
  });

  for (const term of SEARCH_TERMS) {
    test(`CT-04 Searching for "${term}" shows only matching products`, async ({
      page,
    }) => {
      const response = page.waitForResponse(
        (r) =>
          r.url().includes("/products/search") &&
          r.request().method() === "QUERY",
      );
      await homePage.search(term);
      const body = await (await response).json();

      await expect(homePage.itemNames).toHaveCount(body.data.length); // the page shows what the server found
      const names = await homePage.itemNames.allTextContents();
      for (const name of names) {
        expect(name.toLowerCase()).toContain(term.toLowerCase());
      }
    });
  }

  test("CT-05 A category filter shows only that category", async ({ page }) => {
    const category = "Hammer"; // a leaf category

    const response = page.waitForResponse(isProductsQuery);
    await homePage.filters.category(category).check();
    const body = await (await response).json();

    // there must be something to check
    expect(body.data.length, `no products in ${category}`).toBeGreaterThan(0);

    // the page shows what the server sent
    await expect(homePage.itemNames).toHaveCount(body.data.length);

    // every product is in that category
    for (const product of body.data) {
      expect(
        product.category.name,
        `${product.name} is not a ${category}`,
      ).toBe(category);
    }
  });

  test("CT-06 A category and brand filter shows only that category and brand", async ({
    page,
  }) => {
    const category = "Hammer"; // a leaf category
    const brand = "MightyCraft Hardware";

    // 1. the category: wait for its own request
    const categoryDone = page.waitForResponse(isProductsQuery);
    await homePage.filters.category(category).check();
    await categoryDone;

    // 2. the brand: listen again, for the combined request
    const bothDone = page.waitForResponse(isProductsQuery);
    await homePage.filters.brand(brand).check();
    const body = await (await bothDone).json();

    // there must be something to check
    expect(
      body.data.length,
      `no ${brand} product is a ${category}, so pick another pair`,
    ).toBeGreaterThan(0);

    // the page shows what the server sent
    await expect(homePage.itemNames).toHaveCount(body.data.length);

    // every product matches both filters
    for (const product of body.data) {
      expect(
        product.category.name,
        `${product.name} is not a ${category}`,
      ).toBe(category);
      expect(
        product.brand.name,
        `${product.name} is not made by ${brand}`,
      ).toBe(brand);
    }
  });
});
