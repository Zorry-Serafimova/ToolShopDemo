//@ts-check
import { BasePage } from "./BasePage.js";

export class InvoiceDetailsPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.url = /account\/invoices\/.+/;
    this.productsHeading = page.getByRole("heading", { name: "Products" });
    this.generalInfoHeading = page.getByRole("heading", {
      name: "General Information",
    });
    this.invoiceNumber = page.getByTestId("invoice-number");
    this.total = page.getByTestId("total");
    this.productRows = page
      .getByRole("row")
      .filter({ has: page.getByRole("cell") });
    this.invoiceNotExists = page.getByText("This invoice doesn't exist");
  }

  /** @param {string} name */
  productRow(name) {
    return this.productRows.filter({ hasText: name });
  }

  /** @param {string} name */
  quantityOf(name) {
    return this.productRow(name).getByRole("cell").nth(0);
  }

  /** Reads a money value from a readonly input. @param {import('@playwright/test').Locator} input */
  async readAmount(input) {
    const value = (await input.inputValue()) ?? "";
    return Number(value.replace(/[^0-9.]/g, ""));
  }
}
