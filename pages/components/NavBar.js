//@ts-check

export class NavBar {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.navMenuLink = page.getByTestId("nav-menu");
    this.signInLink = page.getByTestId("nav-sign-in");
    this.homeLink = page.getByTestId("nav-home");
    this.signOutLink = page.getByTestId("nav-sign-out");
    this.cartLink = page.getByTestId("nav-cart");
    this.cartBadge = page.getByTestId("cart-quantity");
    this.myInvoicesLink = page.getByTestId("nav-my-invoices");
    this.myFavoritesLink = page.getByTestId("nav-my-favorites");
  }

  

  async goHome() {
    await this.homeLink.click();
  }

  async signOut() {
    await this.navMenuLink.click();
    await this.signOutLink.click();
  }
  async goToCart() {
    await this.cartLink.click();
  }

  async myInvoices() {
    await this.navMenuLink.click();
    await this.myInvoicesLink.click();
  }

  async goToFavorites() {
    await this.navMenuLink.click();
    await this.myFavoritesLink.click();
  }

  /**
 * Clicks a menu link, opening its dropdown first if it has one.
 * 
 * @param {string} testId
 * @param {string} [parent]
 */
async openLink(testId, parent) {
  if(parent) await this.page.getByTestId(parent).click();
  await this.page.getByTestId(testId).click();
}
}
