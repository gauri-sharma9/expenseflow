
const { query } = require('express-validator');

const MONTH_PATTERN = /^(19|20)\d{2}-(0[1-9]|1[0-2])$/;

const monthQuery = query('month')
  .optional()
  .isString()
  .matches(MONTH_PATTERN)
  .withMessage('Month must be YYYY-MM');

const summaryRules = [monthQuery];

const categoryRules = [
  monthQuery,
  query('type')
    .optional()
    .isString()
    .isIn(['income', 'expense'])
    .withMessage('Type must be income or expense')
];

const trendRules = [
  monthQuery,
  query('months')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Months must be 1-12')
];

module.exports = {
  summaryRules,
  categoryRules,
  trendRules
};
