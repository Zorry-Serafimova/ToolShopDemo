// @ts-check
import { test, expect } from "@playwright/test";
import { newUser } from "../data/users.js";
import { RegisterPage } from "../pages/RegisterPage.js";
import { LoginPage } from "../pages/LoginPage.js";
import { AccountPage } from "../pages/AccountPage.js";
import { REGISTER_ERRORS } from "../data/messages.js";

const WEAK_PASSWORDS = [
  { password: "Ab1!", reason: "too short", errorMsg: REGISTER_ERRORS.shortPwd },
  {
    password: "password1!",
    reason: "no uppercase letter",
    errorMsg: REGISTER_ERRORS.pwdRules,
  },
  {
    password: "Password!!",
    reason: "no number",
    errorMsg: REGISTER_ERRORS.pwdRules,
  },
  {
    password: "Password12",
    reason: "no special character",
    errorMsg: REGISTER_ERRORS.pwdRules,
  },
];

test.describe("Register tests", () => {
  /** @type {RegisterPage}  */
  let registerPage;
  /** @type {LoginPage} */
  let loginPage;
  /** @type {AccountPage} */
  let accountPage;
  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    await registerPage.goto();
    loginPage = new LoginPage(page);
    accountPage = new AccountPage(page);
  });

  test("AU-05 Register a new customer", async ({ page }) => {
    const user = newUser();
    await registerPage.register(user);
    await expect(page).toHaveURL(loginPage.url);

    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(accountPage.url);
    await expect(accountPage.nav.navMenuLink).toContainText(
      `${user.firstName} ${user.lastName}`,
    );
  });

  test("AU-06a Register user with required field missing", async ({ page }) => {
    await registerPage.register(newUser({ firstName: "" }));
    await expect(registerPage.firstNameError).toHaveText(
      REGISTER_ERRORS.firstNameRequired,
    );
    await expect(page).toHaveURL(registerPage.url);
  });

  for (const weak of WEAK_PASSWORDS) {
    test(`AU-06b Rejects password with ${weak.reason}`, async ({ page }) => {
      await registerPage.register(newUser({ password: weak.password }));
      await expect(registerPage.passwordError).toHaveText(weak.errorMsg);
      await expect(page).toHaveURL(registerPage.url);
    });
  }
  
  test("AU-09 Postal code fills in the address", async () => {
    await registerPage.fillForAddressLookup(newUser());
    await expect(registerPage.street).not.toBeEmpty();
    await expect(registerPage.city).not.toBeEmpty();
    await expect(registerPage.state).not.toBeEmpty();
  });
});
