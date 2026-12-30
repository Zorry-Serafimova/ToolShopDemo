// @ts-check

export const SUBJECTS = {
  customerService: "Customer service",
  webmaster: "Webmaster",
  return: "Return",
  payments: "Payments",
  warranty: "Warranty",
  orderStatus: "Status of my order",
};

/**
 * @typedef {Object} ContactMessage
* @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {string} message
 * @property {string} subject
 */

/** @type {ContactMessage} */

export const CONTACT = {
  firstName: "Zorry",
  lastName: "Tester123",
  email: "tester@example.com",
  message:
    "Hello! This is a sample message created specifically for your testing needs. It contains well over fifty characters",
  subject: SUBJECTS.customerService,
};
