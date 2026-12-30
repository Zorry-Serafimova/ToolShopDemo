//@ts-check
import { NavBar } from "./components/NavBar.js";

export class BasePage {
  /** @param {import('@playwright/test').Page} page*/
  constructor(page) {
    this.page = page;
    this.title = page.getByTestId("page-title");
    this.nav = new NavBar(page);
    this.toasts = page.getByRole("alert");
  }

  /** @param {string} message */
  toast(message) {
    return this.toasts.filter({ hasText: message });
  }

  /**
   * Reads a price shown as text ("$14.99" → 14.99)
   * @param {import('@playwright/test').Locator} locator
   */
  async readAmount(locator) {
    const priceTexts = (await locator.textContent()) ?? "";
    return Number(priceTexts.replace(/[^0-9.]/g, "")); // also works for " $42.45 ", "$1,234.50", "USD 42.45"
  }
}