// pages/components/Pagination.js
export class Pagination {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.root = page.locator("app-pagination");             // the whole pagination block
    this.previous = this.root.getByTestId("pagination-prev");
    this.next = this.root.getByTestId("pagination-next");
    this.current = this.root.locator("li.active button");   // the highlighted page number
  }

  /** @param {number} n */
  pageButton(n) {
    return this.root.getByRole("button", { name: `Page-${n}`, exact: true });
  }

  /** @param {number} n */
  async goTo(n) {
    await this.pageButton(n).click();
  }
}