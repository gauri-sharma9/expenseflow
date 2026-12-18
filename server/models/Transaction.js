
const mongoose = require('mongoose');

const {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES
} = require('../utils/constants');

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    type: {
      type: String,
      enum: {
        values: TRANSACTION_TYPES,
        message: 'Type must be income or expense'
      },
      required: [true, 'Type is required']
    },

    amountPaise: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [1, 'Amount must be greater than zero'],
      max: [100000000000, 'Amount is too large'],
      validate: {
        validator: Number.isInteger,
        message: 'Amount must be a whole number of paise'
      }
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      validate: {
        validator: function (value) {
          const allowed =
            this.type === 'income'
              ? INCOME_CATEGORIES
              : EXPENSE_CATEGORIES;

          return allowed.includes(value);
        },
        message: (props) =>
          `"${props.value}" is not a valid category for this transaction type`
      }
    },

    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Description must be at most 200 characters'],
      default: ''
    },

    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now
    }
  },
  { timestamps: true }
);

// Indexes for efficient user-specific transaction queries.
transactionSchema.index({ userId: 1, date: -1 });

transactionSchema.index({
  userId: 1,
  type: 1,
  category: 1,
  date: -1
});

module.exports = mongoose.model('Transaction', transactionSchema);
