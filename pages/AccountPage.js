//@ts-check

import { BasePage } from "./BasePage.js";

export class AccountPage extends BasePage {
  /**@param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.url = /account/;
    this.profileNav = page.getByTestId('nav-profile');
  }

  async goToProfile(){
    await this.profileNav.click();
  }
}
