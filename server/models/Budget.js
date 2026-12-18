
const mongoose = require('mongoose');

const { EXPENSE_CATEGORIES } = require('../utils/constants');

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    category: {
      type: String,
      enum: {
        values: EXPENSE_CATEGORIES,
        message: 'Invalid budget category'
      },
      required: [true, 'Category is required']
    },

    month: {
      type: String,
      required: [true, 'Month is required'],
      match: [
        /^\d{4}-(0[1-9]|1[0-2])$/,
        'Month must be in YYYY-MM format'
      ]
    },

    limitPaise: {
      type: Number,
      required: [true, 'Budget limit is required'],
      min: [1, 'Budget limit must be greater than zero'],
      validate: {
        validator: Number.isInteger,
        message: 'Limit must be a whole number of paise'
      }
    }
  },
  { timestamps: true }
);

// One budget per user, category and month.
budgetSchema.index(
  { userId: 1, category: 1, month: 1 },
  { unique: true }
);

module.exports = mongoose.model('Budget', budgetSchema);
