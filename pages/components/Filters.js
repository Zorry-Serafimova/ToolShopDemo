// pages/components/Filters.js
import { ULID } from '../../helpers/patterns.js';

export class Filters {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.categories = page.getByTestId(new RegExp(`^category-${ULID}$`));
    this.brands = page.getByTestId(new RegExp(`^brand-${ULID}$`));
    this.sustainability= page.getByTestId('eco-friendly-filter');
  }

  /**
   * The checkbox with this label, inside one filter group.
   * @param {import('@playwright/test').Locator} group
   * @param {string} name
   */
  #option(group, name) {
    return group.and(this.page.getByRole("checkbox", { name, exact: true }));
  }

  /*What's new here:

group.and(…) finds an element that matches both locators: it's in that group (a brand-… checkbox) and it has that label. So even if a category and a brand ever had the same name, brand("X") would only find the brand. That's scoping without needing a parent element.
new RegExp(…) builds a regex from a string. You need it here because the pattern is assembled with a template literal (`^brand-${ULID}$`), which a plain /…/ regex can't do. The ULID constant means the 26-character rule is written once.
#option is a private helper, as in your encapsulation lesson: tests use category() and brand(), and the shared logic stays hidden.*/


  /** @param {string} name */
  category(name) {
    return this.#option(this.categories, name);
  }

  /** @param {string} name */
  brand(name) {
    return this.#option(this.brands, name);
  }
}