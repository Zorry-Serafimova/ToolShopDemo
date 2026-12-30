//@ts-check

import { expect } from "@playwright/test";
import { ULID } from "../helpers/patterns.js";
import { BasePage } from "./BasePage.js";

export class FavoritesPage extends BasePage {
  /**@param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.url = /account\/favorites/;
    this.cards = page.getByTestId(new RegExp(`^favorite-${ULID}$`,"i"));
    this.emptyMessage = page.getByText('There are no favorites yet');
  }

   async goto() {
      await this.page.goto("/account/favorites");
      await expect(this.page).toHaveURL(this.url);
      await expect(this.title).toHaveText("Favorites");
    }

    /** @param {string} name */
  card(name) {
    return this.cards.filter({hasText: name})
  }
  
  /** @param {string} name */
  async removeFavorite(name) {
    await this.card(name).getByTestId('delete').click();
  }
}


