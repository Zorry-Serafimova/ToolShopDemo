export const LOGIN_ERRORS = {
  emailRequired: "Email is required",
  passwordRequired: "Password is required",
  wrongEmailFormat: "Email format is invalid",
  emailOrPwdWrong: "Invalid email or password",
  accountLocked:
    "Account locked, too many failed attempts. Please contact the administrator.",
};

export const REGISTER_ERRORS = {
  firstNameRequired: "First name is required",
  shortPwd: "Password must be minimal 6 characters long.",
  pwdRules: "Password can not include invalid characters.",
  oldCustomer: "Customer must be younger than 75 years old.",
};

export const CHECKOUT_MESSAGES = {
  paymentSuccess: "Payment was successful",
};

export const CHECKOUT_ERROR_MESSAGES = {
  invalidDateFormat: "Invalid date format. Use MM/YYYY.",
  cvv: "CVV must be 3 or 4 digits.",
  invalidCard: "Invalid card number format.",
  expired: " Expiration date must be in the future.",
  giftCardNumber:
    "Please enter a valid gift card number: exactly 16 letters and/or digits.",
  giftValidation:
    "Please enter a valid validation code: exactly 4 letters and/or digits.",
  bankName: "Bank name can only contain letters and spaces.",
  accountName:
    "Account name can contain letters, numbers, spaces, periods, apostrophes, and hyphens.",
  accountNumber: "Account number must be numeric.",
};

export const CONTACT_ERRORS = {
  firstNameRequired: "First name is required",
  lastNameRequired: "Last name is required",
  emailRequired: "Email is required",
  messageRequired: "Message is required",
  shortMessage: "Message must be minimal 50 characters",
  subjectRequired: "Subject is required",
};

export const PRODUCT_MESSAGES = {
  maxQuantity: "You can order at most 99 of this product",
  favoritesSignedOut: "Unauthorized, can not add product to your favorite list",
  favoritesAdded: "Product added to your favorites list",
  addedToShoppingCart: "Product added to shopping cart",
};

export const CATALOGUE_MESSAGES = {
  noResults: "There are no products found.",
};
