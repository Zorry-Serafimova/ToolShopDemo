//@ts-check

import { expect } from "@playwright/test";
import { BasePage } from "./BasePage.js";

export class ProfilePage extends BasePage {
  /**@param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.url = /account\/profile/;
    this.updateButton = page.getByTestId("update-profile-submit");
    this.firstName = page.getByTestId("first-name");
    this.lastName = page.getByTestId("last-name");
    this.phone = page.getByTestId("phone");
  }

  async goto() {
    await this.page.goto("/account/profile");
    await expect(this.page).toHaveURL(this.url);
    await expect(this.title).toHaveText("Profile");
    await expect(this.firstName).not.toBeEmpty();
  }

  /** @param {string} phone */
  async updatePhone(phone) {
    await this.phone.fill(phone);
    await this.updateButton.click();
  }
}

