// @ts-check
import { expect } from "@playwright/test";
import { newUser } from "../data/users.js";
import { RegisterPage } from "../pages/RegisterPage.js";
import { LoginPage } from "../pages/LoginPage.js";
import { AccountPage } from "../pages/AccountPage.js";

/**
 * Registers a new user and logs them in.
 * @param {import('@playwright/test').Page} page
 * @param {import('../data/users.js').User} [user] a new user is made if you don't pass one
 * @returns {Promise<import('../data/users.js').User>} the user, for tests that need the email or name
 */

export async function registerAndLogin(page, user = newUser()) {
  const registerPage = new RegisterPage(page);
  const loginPage = new LoginPage(page);
  const accountPage = new AccountPage(page);
  await registerPage.goto();
  const registered = page.waitForResponse(
    (r) =>
      r.url().includes("/users/register") && r.request().method() === "POST",
  );
  await registerPage.register(user);
  expect((await registered).status(), "registration failed on the server").toBe(
    201,
  );
  await expect(page).toHaveURL(loginPage.url);
  await loginPage.login(user.email, user.password);
  await expect(accountPage.nav.navMenuLink).toHaveText(
    `${user.firstName} ${user.lastName}`,
  );

  return user;
}
