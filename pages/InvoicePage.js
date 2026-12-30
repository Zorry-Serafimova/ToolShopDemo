//@ts-check
import { expect } from "@playwright/test";
import { BasePage } from "./BasePage.js";

export class InvoicePage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.url = /account\/invoices$/;
    this.invoiceRows = page
      .getByRole("row")
      .filter({ has: page.getByRole("cell") });
  }

  async goto() {
    await this.page.goto("/account/invoices");
    await expect(this.page).toHaveURL(this.url);
  }

  /** @param {string} invoiceNumber  */
  row(invoiceNumber) {
    return this.page.getByRole("row").filter({ hasText: invoiceNumber });
  }

  /** @param {string} invoiceNumber */
  async openInvoice(invoiceNumber) {
    await this.row(invoiceNumber)
      .getByRole("link", { name: "Details" })
      .click();
    await expect(this.page).toHaveURL(/account\/invoices\/.+/);
  }
}
