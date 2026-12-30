//@ts-check
import { BasePage } from "./BasePage.js";
import { expect } from "@playwright/test";

/** Checkout steps 2–4: sign in, billing address, payment. One URL, so one class. */

export class CheckoutPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    //Sign In
    this.alreadySignedInMsg = page.getByText("you are already logged in");
    this.proceedSignedInButton = page.getByTestId("proceed-2");
    this.loginHeading = page.getByRole("heading", { name: "Login" });
    this.guestLogInMsg = page.getByText("Continuing as guest");
    this.continueGuestHeading = page.getByRole("heading", {
      name: "Continue as Guest",
    });
    this.guestEmail = page.getByTestId("guest-email");
    this.guestFirstName = page.getByTestId("guest-first-name");
    this.guestLastName = page.getByTestId("guest-last-name");
    this.continueAsGuestButton = page.getByTestId("guest-submit");
    this.continueAsGuestTab = page.getByRole("tab", {
      name: "Continue as Guest",
    });
    this.proceedAsGuestButton = page.getByTestId("proceed-2-guest");

    //Billing Address
    this.billingHeading = page.getByRole("heading", {
      name: "Billing Address",
    });
    this.country = page.getByTestId("country");
    this.postalCode = page.getByTestId("postal_code");
    this.houseNumber = page.getByTestId("house_number");
    this.street = page.getByTestId("street");
    this.city = page.getByTestId("city");
    this.state = page.getByTestId("state");
    this.proceedBillingButton = page.getByTestId("proceed-3");

    //Payment
    this.paymentHeading = page.getByRole("heading", { name: "Payment" });
    this.paymentDropdown = page.getByTestId("payment-method"); //Cash on Delivery, Bank Transfer, Credit Card, Buy Now Pay Later,Gift Card
    this.finishButton = page.getByTestId("finish");
    this.paymentSuccessMsg = page.getByTestId("payment-success-message");

    //Bank Transfer
    this.bankName = page.getByTestId("bank_name");
    this.accountNumber = page.getByTestId("account_number");
    this.accountName = page.getByTestId("account_name");

    //Credit Card
    this.creditCardNumber = page.getByTestId("credit_card_number");
    this.expirationDate = page.getByTestId("expiration_date");
    this.cvv = page.getByTestId("cvv");
    this.cardHolderName = page.getByTestId("card_holder_name");

    //Buy Now Pay Later
    this.installmentsDropdown = page.getByTestId("monthly_installments");

    //Gift Card
    this.giftCardNumber = page.getByTestId("gift_card_number");
    this.validationCode = page.getByTestId("validation_code");

    //Invoice
    this.thankYouMsg = page.getByText("Thanks for your order! Your invoice");
  }

  holderNameError() {
    return this.cardHolderName.locator("..").locator(".alert-danger");
  }

  async continueAsGuest() {
    await this.continueAsGuestButton.click();
  }

  async goToGuestTab() {
    await this.continueAsGuestTab.click();
  }

  async proceedAsGuest() {
    await this.proceedAsGuestButton.click();
  }

  async proceedSignedIn() {
    await this.proceedSignedInButton.click();
  }

  async proceedFromBilling() {
    await this.proceedBillingButton.click();
  }

    /**
   * Fills the billing address. Country, postal code and house number trigger the
   * lookup, which fills street, city and state. A test can still override those.
   * @param {Partial<import('../data/addresses.js').Address>} address
   */
  async fillAddress(address) {
    if (address.country)
      await this.country.selectOption({ label: address.country });
    if (address.postalCode) await this.postalCode.fill(address.postalCode);

    if (address.country && address.postalCode && address.houseNumber) {
      const lookup = this.page.waitForResponse((r) =>
        r.url().includes("/postcode-lookup"),
      ); // listen first
      await this.houseNumber.fill(address.houseNumber);
      await this.houseNumber.blur();
      const data = await (await lookup).json();

      // wait until the page has written the lookup's values
      if (data.street) await expect(this.street).toHaveValue(data.street);
      if (data.city) await expect(this.city).toHaveValue(data.city);
      if (data.state) await expect(this.state).toHaveValue(data.state);
    } else if (address.houseNumber) {
      await this.houseNumber.fill(address.houseNumber);
    }

    // only when a test asks for it (e.g. CK-03a's city: "")
    if (address.street !== undefined) await this.street.fill(address.street);
    if (address.city !== undefined) await this.city.fill(address.city);
    if (address.state !== undefined) await this.state.fill(address.state);

    if (address.street !== undefined)
      await expect(this.street).toHaveValue(address.street);
    if (address.city !== undefined)
      await expect(this.city).toHaveValue(address.city);
    if (address.state !== undefined)
      await expect(this.state).toHaveValue(address.state);
  }

  async checkPayment() {
    await this.finishButton.click();
    await expect(this.paymentSuccessMsg).toBeVisible();
  }

  async confirmOrder() {
    await this.finishButton.click();
  }
  /**
   * Picks a payment method by its visible label.
   * @param {string} method
   */
  async choosePayment(method) {
    await this.paymentDropdown.selectOption({ label: method });
  }

  /**
 /**
 * Chooses a payment method and fills in whatever fields it needs.
 * @param {import('../data/payments.js').Payment} payment
 */
  async fillPayment(payment) {
    await this.choosePayment(payment.method);
    if (payment.bankName) await this.bankName.fill(payment.bankName);
    if (payment.accountName) await this.accountName.fill(payment.accountName);
    if (payment.accountNumber)
      await this.accountNumber.fill(payment.accountNumber);
    if (payment.cardNumber)
      await this.creditCardNumber.fill(payment.cardNumber);
    if (payment.expiration) await this.expirationDate.fill(payment.expiration);
    if (payment.cvv) await this.cvv.fill(payment.cvv);
    if (payment.holderName) await this.cardHolderName.fill(payment.holderName);
    if (payment.instalments)
      await this.installmentsDropdown.selectOption({
        label: payment.instalments,
      });
    if (payment.giftCardNumber)
      await this.giftCardNumber.fill(payment.giftCardNumber);
    if (payment.validationCode)
      await this.validationCode.fill(payment.validationCode);
  }
}
