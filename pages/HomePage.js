// pages/HomePage.js
// @ts-check
import { expect } from "@playwright/test";
import { BasePage } from "./BasePage.js";
import { Filters } from "./components/Filters.js";
import { Pagination } from "./components/Pagination.js";
import { ULID } from "../helpers/patterns.js";

export class HomePage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.searchBox = page.getByTestId("search-query"); // check with codegen
    this.searchButton = page.getByTestId("search-submit"); // check with codegen
    this.cards = page.getByTestId(new RegExp(`^product-${ULID}$`, "i"));
    this.itemNames = page.getByTestId("product-name");
    this.itemPrices = page.getByTestId("product-price");
    this.searchCaption = page.getByTestId("search-caption");
    this.sortDropdown = page.getByTestId("sort");
    this.noSearchResults = page.getByTestId('no-results');
    this.filters = new Filters(page);
    this.pagination = new Pagination(page);
  }

  async goto() {
    await this.page.goto("/");
    await expect(this.itemNames.first()).toBeVisible();
  }

  /** @param {string} term */
  async search(term) {
    const response = this.page.waitForResponse((res) =>
      res.url().includes("/products/search"),
    );
    await this.searchBox.fill(term);
    await this.searchButton.click();
    return await response; // the test can use it, or ignore it
  }

  /** @param {string} name */
  async openProduct(name) {
    await this.itemNames.filter({ hasText: name }).click();
    await expect(this.page).toHaveURL(/\/product\//);
  }

  /** @param {string} label */
  async sortBy(label){
    await this.sortDropdown.selectOption({label});
  }
  
  /** All prices on the page, in order, as numbers ("$14.99" → 14.99). */
async readPrices() {
  const texts = await this.itemPrices.allTextContents();
  return texts.map((text) => Number(text.replace(/[^0-9.]/g, "")));
}
}


