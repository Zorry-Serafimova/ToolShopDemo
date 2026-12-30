/**
 * @typedef {Object} Payment
 * @property {string} method
 * @property {string} [bankName]
 * @property {string} [accountName]
 * @property {string} [accountNumber]
 * @property {string} [cardNumber]
 * @property {string} [expiration]
 * @property {string} [cvv]
 * @property {string} [holderName]
 * @property {string} [instalments]
 * @property {string} [giftCardNumber]
 * @property {string} [validationCode]
 */

export const PAYMENTS = {
  bankTransfer: {
    method: "Bank Transfer",
    bankName: "Test Bank",
    accountName: "Zorry Test",
    accountNumber: "123456789",
  },
  cashOnDelivery: {
    method: "Cash on Delivery",
  },
  creditCard: {
    method: "Credit Card",
    cardNumber: "4111-1111-1111-1111",
    expiration: "12/2030",
    cvv: "123",
    holderName: "Zorry Test",
  },
  buyNowPayLater: {
    method: "Buy Now Pay Later",
    instalments: "3 Monthly Installments",
  },
  giftCard: {
    method: "Gift Card",
    giftCardNumber: "GIFT123456789021",
    validationCode: "AB12",
  },
};