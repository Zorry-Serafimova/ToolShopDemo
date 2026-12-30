import { ADDRESS } from "./addresses.js";

const USERS = {
  customer: {
    email: "customer@practicesoftwaretesting.com",
    password: "welcome01",
    name: "Jane Doe",
  },
  customer2: {
    email: "customer2@practicesoftwaretesting.com",
    password: "welcome01",
    name: "Jack Howe",
  },
};

/**
 * @typedef {Object} User
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} dateOfBirth
 * @property {string} email
 * @property {string} password
 * @property {string} phone
 * @property {string} country
 * @property {string} postalCode
 * @property {string} houseNumber
 * @property {string} [street]
 * @property {string} [city]
 * @property {string} [state]
 */

/**
 * A new customer with a unique email. Pass any fields to change them,
 * e.g. newUser({ password: "weak" }).
 * @param {Partial<User>} [overrides]
 * @returns {User}
 */
function newUser(overrides = {}) {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    firstName: "Zorry",
    lastName: `Tester+${id.slice(-8)}`,
    dateOfBirth: "1990-05-15",
    phone: "3125550123",
    email: `zorry+${id}@example.com`,
    password: "Str0ng!Pass2026",
    ...ADDRESS,
    ...overrides,
  };
}
export { USERS, newUser };
