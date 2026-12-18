// Accepts up to 9 integer digits and 2 decimal places.
const AMOUNT_PATTERN = /^\d{1,9}(\.\d{1,2})?$/;

const isValidAmount = (value) => {
  return AMOUNT_PATTERN.test(String(value).trim());
};

const rupeesToPaise = (value) => {
  return Math.round(Number(String(value).trim()) * 100);
};

module.exports = {
  isValidAmount,
  rupeesToPaise
};