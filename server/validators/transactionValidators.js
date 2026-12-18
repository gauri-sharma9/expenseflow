
const { body, param, query } = require('express-validator');

const {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES
} = require('../utils/constants');

const { isValidAmount, rupeesToPaise } = require('../utils/money');
const { parseDateOnly } = require('../utils/dateHelpers');

const ALL_CATEGORIES = [
  ...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
];

// Validation for creating and updating transactions.
const transactionRules = [
  body('type')
    .isIn(TRANSACTION_TYPES)
    .withMessage('Type must be income or expense'),

  body('amount').custom((value) => {
    if (!isValidAmount(value)) {
      throw new Error('Amount must be a number with at most 2 decimal places');
    }

    if (rupeesToPaise(value) < 1) {
      throw new Error('Amount must be greater than zero');
    }

    return true;
  }),

  body('category').custom((value, { req }) => {
    if (!TRANSACTION_TYPES.includes(req.body.type)) {
      return true;
    }

    const allowed =
      req.body.type === 'income'
        ? INCOME_CATEGORIES
        : EXPENSE_CATEGORIES;

    if (!allowed.includes(value)) {
      throw new Error(`Category must be one of: ${allowed.join(', ')}`);
    }

    return true;
  }),

  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be text')
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description must be at most 200 characters'),

  body('date').custom((value) => {
    if (!parseDateOnly(value)) {
      throw new Error('Date must be a valid date in YYYY-MM-DD format');
    }

    return true;
  })
];

// Validation for transaction IDs.
const idRule = [
  param('id')
    .isMongoId()
    .withMessage('Invalid transaction id')
];

// Validation for transaction listing and filters.
const listQueryRules = [
  query('type')
    .optional()
    .isString()
    .isIn(TRANSACTION_TYPES)
    .withMessage('Invalid type'),

  query('category')
    .optional()
    .isString()
    .isIn(ALL_CATEGORIES)
    .withMessage('Invalid category'),

  query('month')
    .optional()
    .isString()
    .matches(/^\d{4}-(0[1-9]|1[0-2])$/)
    .withMessage('Month must be YYYY-MM'),

  query('search')
    .optional()
    .isString()
    .isLength({ max: 100 })
    .withMessage('Search must be at most 100 characters'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be 1 or more'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be 1-100')
];

module.exports = {
  transactionRules,
  idRule,
  listQueryRules
};
