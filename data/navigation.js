//@ts-check

/**
 * @typedef {Object} NavLink
 * @property {string} name        for the test title
 * @property {string} testId      the link to click
 * @property {string} [parent]    a dropdown to open first (Categories)
 * @property {RegExp} url
 * @property {string} titleStart  the start of the browser tab title
 * @property {string} [heading]   the page-title text, if the page has one
 */

/** @type {NavLink[]} */
export const NAV_LINKS = [
  {
    name: "Home",
    testId: "nav-home",
    url: /\/$/,
    titleStart: "Practice Software Testing",
  },
  {
    name: "Hand Tools",
    parent: "nav-categories",
    testId: "nav-hand-tools",
    url: /\/category\/hand-tools$/,
    titleStart: "Hand Tools",
    heading: "Category: Hand Tools",
  },
  {
    name: "Power Tools",
    parent: "nav-categories",
    testId: "nav-power-tools",
    url: /\/category\/power-tools$/,
    titleStart: "Power Tools",
    heading: "Category: Power Tools",
  },
  {
    name: "Other",
    parent: "nav-categories",
    testId: "nav-other",
    url: /\/category\/other$/,
    titleStart: "Other",
    heading: "Category: Other",
  },
  {
    name: "Special Tools",
    parent: "nav-categories",
    testId: "nav-special-tools",
    url: /\/category\/special-tools$/,
    titleStart: "Practice Software Testing",
    heading: "Category: Special Tools",
  }, //There are no products found.
  {
    name: "Rentals",
    parent: "nav-categories",
    testId: "nav-rentals",
    url: /rentals$/,
    titleStart: "Rentals Overview",
    heading: "Rentals",
  },
  {
    name: "Contact",
    testId: "nav-contact",
    url: /contact$/,
    titleStart: "Contact Us",
  },
  {
    name: "Sign in",
    testId: "nav-sign-in",
    url: /\/auth\/login$/,
    titleStart: "Login",
  },
];

export const ACCOUNT_URLS = [
  "/account",
  "/account/profile",
  "/account/invoices",
  "/account/favorites",
  "/account/messages", //There are no messages yet. Navigate to the contact form and fill out the form.
];

/** @type {NavLink[]} */
export const USER_MENU_LINKS = [
  {
    name: "My account",
    parent: "nav-menu",
    testId: "nav-my-account",
    url: /\/account$/,
    titleStart: "Overview",
    heading: "My account",
  },
  {
    name: "My favorites",
    parent: "nav-menu",
    testId: "nav-my-favorites",
    url: /\/account\/favorites$/,
    titleStart: "Favorites",
    heading: "Favorites",
  },
  {
    name: "My profile",
    parent: "nav-menu",
    testId: "nav-my-profile",
    url: /\/account\/profile$/,
    titleStart: "Profile",
    heading: "Profile",
  },
  {
    name: "My invoices",
    parent: "nav-menu",
    testId: "nav-my-invoices",
    url: /\/account\/invoices$/,
    titleStart: "Invoices",
    heading: "Invoices",
  },
  {
    name: "My messages",
    parent: "nav-menu",
    testId: "nav-my-messages",
    url: /\/account\/messages$/,
    titleStart: "Messages",
    heading: "Messages",
  },
];
