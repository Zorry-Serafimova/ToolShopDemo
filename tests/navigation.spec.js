// @ts-check
import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage.js";
import { LoginPage } from "../pages/LoginPage.js";
import {
  NAV_LINKS,
  ACCOUNT_URLS,
  USER_MENU_LINKS,
} from "../data/navigation.js";
import { RegisterPage } from "../pages/RegisterPage.js";

test.describe("Navigation", () => {
  /** @type {HomePage} */
  let homePage;
  /** @type {LoginPage} */
  let loginPage;
  /** @type {RegisterPage} */
  let registerPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    registerPage = new RegisterPage(page);
  });

    /**
   * Opens a menu link and checks where it leads.
   * @param {import('@playwright/test').Page} page
   * @param {import('../data/navigation.js').NavLink} link
   */
  async function openAndCheck(page, link) {
    await homePage.nav.openLink(link.testId, link.parent);
    await expect(page).toHaveURL(link.url);
    await expect(page).toHaveTitle(new RegExp(`^${link.titleStart}`));
    if (link.heading)
      await expect(page.getByTestId("page-title")).toHaveText(link.heading);
  }

  test.describe("Signed out", () => {
    for (const link of NAV_LINKS) {
      test(`NV-01 Menu link: ${link.name}`, async ({ page }) => {
        await registerPage.goto();
        await openAndCheck(page,link);
      });
    }

    for (const url of ACCOUNT_URLS) {
      test(`NV-02 Signed out, ${url} redirects to login`, async ({ page }) => {
        await page.goto(url);
        await expect(page).toHaveURL(loginPage.url);
        await expect(loginPage.loginButton).toBeVisible();
      });
    }
  });

  test.describe("Signed in", () => {
    test.beforeEach(async () => {
      await loginPage.loginAs(); // customer2: these tests only look
      await homePage.goto();
    });

    for (const link of USER_MENU_LINKS) {
      test(`NV-03 User menu: ${link.name}`, async ({ page }) => {
        await openAndCheck(page,link);
      });
    }
  });
});
