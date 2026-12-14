
const { body } = require('express-validator');

const registerRules = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be 2-50 characters'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email')
    .normalizeEmail({ gmail_remove_dots: false }),

  body('password')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8-72 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain a letter')
    .matches(/\d/)
    .withMessage('Password must contain a number')
];

const loginRules = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email')
    .normalizeEmail({ gmail_remove_dots: false }),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

module.exports = {
  registerRules,
  loginRules
};
