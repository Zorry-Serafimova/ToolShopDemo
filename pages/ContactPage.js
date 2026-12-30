//@ts-check

import { expect } from "@playwright/test";
import { BasePage } from "./BasePage.js";

export class ContactPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.url = /contact/;
    this.heading = page.getByRole("heading", { name: "Contact" });
    this.firstName = page.getByTestId("first-name");
    this.lastName = page.getByTestId("last-name");
    this.email = page.getByTestId("email");
    this.subject = page.getByTestId("subject");
    this.message = page.getByTestId("message");
    this.sendButton = page.getByTestId("contact-submit");
  }

  async goto() {
    await this.page.goto("/contact");
    await expect(this.page).toHaveURL(this.url);
    await expect(this.heading).toBeVisible();
  }

  /** @param {string} name */
  field(name) {
    return this.page.getByTestId(name);
  }

  /** @param {string} subject */
  async chooseSubject(subject) {
    await this.subject.selectOption({ label: subject });
  }

  async sendForm() {
    await this.sendButton.click();
  }

  /** @param {string} field e.g. "message", "first-name" */
  error(field) {
    return this.page.getByTestId(`${field}-error`);
  }

  /** @param {Partial<import('../data/contact.js').ContactMessage>} msg */
  async fill(msg) {
    if (msg.firstName !== undefined) await this.firstName.fill(msg.firstName);
    if (msg.lastName !== undefined) await this.lastName.fill(msg.lastName);
    if (msg.email !== undefined) await this.email.fill(msg.email);
    if (msg.subject) await this.chooseSubject(msg.subject);
    else if (msg.subject === "") {
      await this.subject.focus();
      await this.subject.blur();
    } // touch it, select nothing
    if (msg.message !== undefined) await this.message.fill(msg.message);
  }
}

/*
https://practicesoftwaretesting.com/contact
Contact Us - Practice Software Testing - Toolshop - v5.0
h3 Contact - title
data-tests:
first name = first-name
last name = last-name
email = email
subject = subject

values: Customer service (customer-service), Webmaster, Return, Payments, Warranty, 
Status of my order (status-of-order)

message = message
attachment - choose file - data-test="attachment", accept .txt
input formcontrolname='attachment'
input type submit - contact-submit, look like btn but its not in a button html
First name is required, last name is required, email is required
message error = message-error, Message is required, Message must be minimal 50 characters

subject-error = Subject is required
Thanks for your message! We will contact you shortly. - role-alert
https://api.practicesoftwaretesting.com/messages
*/
