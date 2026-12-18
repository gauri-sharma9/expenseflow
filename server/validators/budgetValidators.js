const { body, param, query } = require('express-validator');

const { EXPENSE_CATEGORIES } = require('../utils/constants');
const { isValidAmount, rupeesToPaise } = require('../utils/money');

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const budgetRules = [
  body('category')
    .isIn(EXPENSE_CATEGORIES)
    .withMessage(`Category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`),

  body('month')
    .isString()
    .matches(MONTH_PATTERN)
    .withMessage('Month must be YYYY-MM'),

  body('limit').custom((value) => {
    if (!isValidAmount(value)) {
      throw new Error('Limit must be a number with at most 2 decimal places');
    }

    if (rupeesToPaise(value) < 1) {
      throw new Error('Limit must be greater than zero');
    }

    return true;
  })
];

const monthQueryRules = [
  query('month')
    .optional()
    .isString()
    .matches(MONTH_PATTERN)
    .withMessage('Month must be YYYY-MM')
];

const budgetIdRule = [
  param('id')
    .isMongoId()
    .withMessage('Invalid budget id')
];

module.exports = {
  budgetRules,
  monthQueryRules,
  budgetIdRule
};