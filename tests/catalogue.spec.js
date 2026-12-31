// @ts-check
import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage.js";
import { ProductPage } from "../pages/ProductPage.js";
import { CATALOGUE_MESSAGES } from "../data/messages.js";
import { SORT_OPTIONS } from "../data/sortOptions.js";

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

  const NAME_AND_PRICE = SORT_OPTIONS.filter((o) => !o.value.startsWith("co2"));

  for (const option of NAME_AND_PRICE) {
    test(`CT-07 Sorting by ${option.label}`, async ({ page }) => {
      const [by, direction] = option.value.split(",");

      const sortDone = page.waitForResponse(isProductsQuery);
      await homePage.sortBy(option.label);
      await expect(homePage.sortDropdown).toHaveValue(option.value); // the choice took effect
      const body = await (await sortDone).json();
      await expect(homePage.cards).toHaveCount(body.data.length); // the sorted list is on the page

      if (by === "name") {
        const names = (await homePage.itemNames.allTextContents()).map((n) =>
          n.trim(),
        );
        const expected = [...names].sort((a, b) => a.localeCompare(b));
        if (direction === "desc") expected.reverse();
        expect(names).toEqual(expected);
      } else {
        const prices = await homePage.readPrices();
        const expected = [...prices].sort((a, b) => a - b);
        if (direction === "desc") expected.reverse();
        expect(prices).toEqual(expected);
      }
    });
  }

  test("CT-08 Removing a filter brings back the full list", async ({ page }) => {
  const category = "Hammer";
  const before = await homePage.itemNames.allTextContents();   // the unfiltered list

  // filter: the list must change
  const filtered = page.waitForResponse(isProductsQuery);
  await homePage.filters.category(category).check();
  const body = await (await filtered).json();
  await expect(homePage.itemNames).toHaveCount(body.data.length);
  expect(await homePage.itemNames.allTextContents(), "the filter changed nothing").not.toEqual(before);

  // unfilter: the original list comes back
  const cleared = page.waitForResponse(isProductsQuery);
  await homePage.filters.category(category).uncheck();
  await (await cleared).json();
  await expect(homePage.itemNames).toHaveText(before);   // same products, same order
});

test("CT-09 Page 2 shows different products than page 1", async ({ page }) => {
  const page1 = await homePage.itemNames.allTextContents();

  const nextPage = page.waitForResponse(isProductsQuery);
  await homePage.pagination.next.click();
  const body = await (await nextPage).json();
  await expect(homePage.itemNames).toHaveCount(body.data.length);
  await expect(homePage.pagination.current).toHaveText("2");   // we're really on page 2

  const page2 = await homePage.itemNames.allTextContents();

  // none of page 2's products were on page 1
  for (const name of page2) {
    expect(page1, `${name} is on both pages`).not.toContain(name);
  }
  // no product appears twice on page 2
  expect(new Set(page2).size, "a product is repeated on page 2").toBe(page2.length);
});
});
