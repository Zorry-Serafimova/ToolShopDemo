// @ts-check
import { test, expect } from "@playwright/test";
import { ContactPage } from "../pages/ContactPage.js";
import { CONTACT } from "../data/contact.js";
import { CONTACT_ERRORS } from "../data/messages.js";
import { error } from "node:console";

test.describe("Contact tests", () => {
  /** @type {ContactPage} */
  let contactPage;

  const MISSING_FIELDS = [
    {
      field: "first-name",
      msg: { ...CONTACT, firstName: "" },
      error: CONTACT_ERRORS.firstNameRequired,
    },
    {
      field: "last-name",
      msg: { ...CONTACT, lastName: "" },
      error: CONTACT_ERRORS.lastNameRequired,
    },
    {
      field: "email",
      msg: { ...CONTACT, email: "" },
      error: CONTACT_ERRORS.emailRequired,
    },
    {
      field: "subject",
      msg: { ...CONTACT, subject: "" },
      error: CONTACT_ERRORS.subjectRequired,
    },
    {
      field: "message",
      msg: { ...CONTACT, message: "" },
      error: CONTACT_ERRORS.messageRequired,
    },
  ];

  test.beforeEach(async ({ page }) => {
    contactPage = new ContactPage(page);
    await contactPage.goto();
  });

  test("CF-01 Sends a message", async () => {
    await contactPage.fill(CONTACT);
    await contactPage.sendForm();
    await expect(contactPage.toast("Thanks for your message")).toBeVisible();
  });

  for (const { field, msg, error } of MISSING_FIELDS) {
    test(`CF-02 Requires ${field}`, async () => {
      await contactPage.fill(msg);
      await expect(contactPage.field(field)).toHaveValue("");
      await contactPage.sendForm();
      await expect(contactPage.error(field)).toHaveText(error);
      await expect(
        contactPage.toast("Thanks for your message"),
      ).not.toBeVisible();
    });
  }

  test("CF-03a Rejects a 49-character message", async () => {
  await contactPage.fill({ ...CONTACT, message: "a".repeat(49) });
  await contactPage.sendForm();
  await expect(contactPage.error("message")).toHaveText(CONTACT_ERRORS.shortMessage);
});

test("CF-03b Accepts a message of exactly 50 characters", async () => {
  await contactPage.fill({ ...CONTACT, message: "a".repeat(50) });
  await contactPage.sendForm();
  await expect(contactPage.toast("Thanks for your message")).toBeVisible();
  await expect(contactPage.error("message")).toBeHidden();
});
});
