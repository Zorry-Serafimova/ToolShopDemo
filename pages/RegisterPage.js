//@ts-check
import { expect } from "@playwright/test";
import { BasePage } from "./BasePage.js";

/**@typedef {import('../data/users.js').User} User */

export class RegisterPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */

  constructor(page) {
    super(page);
    this.url = /auth\/register/;
    this.firstName = page.getByTestId("first-name");
    this.lastName = page.getByTestId("last-name");
    this.dateOfBirth = page.getByTestId("dob");
    this.country = page.getByTestId("country");
    this.postalCode = page.getByTestId("postal_code");
    this.houseNumber = page.getByTestId("house_number");
    this.street = page.getByTestId("street");
    this.city = page.getByTestId("city");
    this.state = page.getByTestId("state");
    this.phone = page.getByTestId("phone");
    this.email = page.getByTestId("email");
    this.password = page.getByTestId("password");
    this.registerButton = page.getByTestId("register-submit");
    this.codeLookupHint = page.getByTestId("postcode-lookup-hint");
    this.firstNameError = page.getByTestId("first-name-error");
    this.passwordError = page.getByTestId("password-error");
  }

  async goto() {
    await this.page.goto("/auth/register");
    await expect(this.page).toHaveURL(this.url);
    await expect(this.firstName).toBeVisible(); // the form is ready to use
  }

  /**
   * Fills the whole form and submits it. Empty values are skipped.
   * @param {User} user
   */
  async register(user) {
    // the site only runs the lookup when all of these are filled
    if (
      user.firstName &&
      user.lastName &&
      user.dateOfBirth &&
      user.country &&
      user.postalCode &&
      user.houseNumber
    ) {
      const lookup = this.page.waitForResponse((r) =>
        r.url().includes("/postcode-lookup"),
      ); // listen first
      await this.fillForAddressLookup(user);
      await this.houseNumber.blur(); // leave the field now, so the "change" fires now
      const data = await (await lookup).json();
      if (data.street) await expect(this.street).toHaveValue(data.street);
      if (data.city) await expect(this.city).toHaveValue(data.city);
      if (data.state) await expect(this.state).toHaveValue(data.state);
    } else {
      await this.fillForAddressLookup(user);
    }

    if (user.street !== undefined) await this.street.fill(user.street);
    if (user.city !== undefined) await this.city.fill(user.city);
    if (user.state !== undefined) await this.state.fill(user.state);

    // prove our values stuck
    if (user.street !== undefined)
      await expect(this.street).toHaveValue(user.street);
    if (user.city !== undefined) await expect(this.city).toHaveValue(user.city);
    if (user.state !== undefined)
      await expect(this.state).toHaveValue(user.state);

    if (user.phone) await this.phone.fill(user.phone);
    if (user.email) await this.email.fill(user.email);
    if (user.password) await this.password.fill(user.password);
    await this.registerButton.click();
  }

  /**
   * Fills only what the address lookup needs (name, date of birth, country,
   * postal code, house number), so the lookup fills street, city and state.
   * Doesn't submit.
   * @param {User} user
   */
  async fillForAddressLookup(user) {
    if (user.firstName) await this.firstName.fill(user.firstName);
    if (user.lastName) await this.lastName.fill(user.lastName);
    if (user.dateOfBirth) await this.dateOfBirth.fill(user.dateOfBirth);
    if (user.country) await this.country.selectOption({ label: user.country });
    if (user.postalCode) await this.postalCode.fill(user.postalCode);
    if (user.houseNumber) await this.houseNumber.fill(user.houseNumber);
  }
}
