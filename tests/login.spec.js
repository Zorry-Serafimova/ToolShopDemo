// @ts-check
import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { newUser, USERS } from "../data/users";
import { AccountPage } from "../pages/AccountPage";
import { RegisterPage } from "../pages/RegisterPage";
import { LOGIN_ERRORS } from "../data/messages";

const INVALID_EMAILS = [
  {
    reason: "missing @",
    value: "abc",
  },
  { reason: "missing domain", value: "abc@" },
  { reason: "missing username before @", value: "@example.com" },
  // { reason: "missing top level domain", value: "abc@example" },
  { reason: "contains spaces", value: "abc @ example. com" },
  { reason: "multiple @ symbols", value: "acb@@example.com" },
];

test.describe("Login tests", () => {
  /** @type {LoginPage} loginPage*/
  let loginPage;
  /** @type {AccountPage} accountPage */
  let accountPage;
  /**@type {RegisterPage} */
  let registerPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
    accountPage = new AccountPage(page);
    registerPage = new RegisterPage(page);
  });

  test("AU-01 Valid sign-in", async ({ page }) => {
    const account = USERS.customer2;
    await loginPage.login(account.email, account.password);
    await expect(loginPage.emailField).toHaveValue(account.email);
    await expect(page).toHaveURL(accountPage.url);
    await expect(page).toHaveTitle(/Overview/);
    await expect(accountPage.title).toHaveText("My account");
    await expect(accountPage.nav.navMenuLink).toContainText(account.name);
  });

  test("AU-02 Wrong password", async ({ page }) => {
    const user = newUser();
    await registerPage.goto();
    await registerPage.register(user);
    await expect(page).toHaveURL(loginPage.url);

    await loginPage.login(user.email, "wrongPwd1!");
    await expect(loginPage.loginError).toHaveText(LOGIN_ERRORS.emailOrPwdWrong);
    await expect(page).toHaveURL(loginPage.url);
  });

  test("AU-03 Empty fields", async ({ page }) => {
    await loginPage.loginButton.click();
    await expect(loginPage.emailError).toHaveText(LOGIN_ERRORS.emailRequired);
    await expect(loginPage.passwordError).toHaveText(
      LOGIN_ERRORS.passwordRequired,
    );
    await expect(page).toHaveURL(loginPage.url);
  });

  for (const invalidEmail of INVALID_EMAILS) {
    test(`04 Invalid email format ${invalidEmail.reason}`, async ({ page }) => {
      const account = USERS.customer;
      await loginPage.login(invalidEmail.value, account.password);
      await expect(loginPage.emailError).toHaveText(
        LOGIN_ERRORS.wrongEmailFormat,
      );
      await expect(page).toHaveURL(loginPage.url);
    });
  }

  test("AU-07 Sign out", async ({ page }) => {
    const user = newUser();
    await registerPage.goto();
    await registerPage.register(user);
    await expect(page).toHaveURL(loginPage.url);
    await loginPage.login(user.email, user.password);
    await expect(accountPage.nav.navMenuLink).toContainText(
      `${user.firstName} ${user.lastName}`,
    );
    await expect(page).toHaveURL(accountPage.url);
    await accountPage.nav.signOut();
    await expect(page).toHaveURL(loginPage.url);
    await expect(loginPage.loginButton).toBeVisible();
    await page.goto("/account");
    await expect(page).toHaveURL(loginPage.url);
  });

  test("AU-08 account lock after 3 failed attempts", async ({ page }) => {
    const user = newUser();
    await registerPage.goto();
    await registerPage.register(user);
    await expect(page).toHaveURL(loginPage.url);
    for (let i = 0; i < 3; i++) {
      const response = page.waitForResponse((r) =>
        r.url().includes("/users/login"),
      ); // listen first
      await loginPage.login(user.email, "wrongPwd");
      await response; // this attempt was counted
    }
    await loginPage.login(user.email,"wrongPwd");
    await expect(loginPage.loginError).toHaveText(LOGIN_ERRORS.accountLocked);
    await expect(page).toHaveURL(loginPage.url);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
