//@ts-check
import { expect } from "@playwright/test";
import { USERS } from "../data/users.js";
import { BasePage } from "./BasePage.js";

export class LoginPage extends BasePage {
  /**@param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.emailField = page.getByTestId("email");
    this.passwordField = page.getByTestId("password");
    this.loginButton = page.getByTestId("login-submit");
    this.registerAccountLink = page.getByTestId("register-link");
    this.forgotPwdLink = page.getByTestId("forgot-password-link");
    this.loginError = page.getByTestId("login-error");
    this.emailError = page.getByTestId("email-error");
    this.passwordError = page.getByTestId("password-error");
    this.url = /auth\/login/;
  }

  async goto() {
    await this.page.goto("/auth/login");
    await expect(this.loginButton).toBeEnabled();
  }

  //fills the form and clicks login
  /**
   * @param {string} user
   * @param {string} pass
   */
  async login(user, pass) {
    if (user) await this.emailField.fill(user);
    if (pass) await this.passwordField.fill(pass);
    await this.loginButton.click();
  }

  //for tests that just need to be logged in
  async loginAs(user = USERS.customer2.email, pass = USERS.customer2.password) {
    await this.goto();
    await this.login(user, pass);
    await expect(this.page).toHaveURL(/account/);
    await expect(this.title).toHaveText("My account");
  }
}
