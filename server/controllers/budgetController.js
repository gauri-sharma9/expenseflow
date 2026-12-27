const Budget = require('../models/Budget');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { rupeesToPaise } = require('../utils/money');
const { currentMonth } = require('../utils/dateHelpers');
const { getBudgetStatusForMonth } = require('../services/budgetService');

// Create or update a budget.
exports.upsertBudget = asyncHandler(async (req, res) => {
  const { category, month, limit } = req.body;

  const budget = await Budget.findOneAndUpdate(
    {
      userId: req.user._id,
      category,
      month
    },
    {
      $set: {
        limitPaise: rupeesToPaise(limit)
      }
    },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  res.status(200).json({
    success: true,
    data: { budget }
  });
});

// Get budgets, optionally filtered by month.
exports.getBudgets = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };

  if (req.query.month) {
    filter.month = req.query.month;
  }

  const budgets = await Budget.find(filter)
    .sort({ month: -1, category: 1 });

  res.status(200).json({
    success: true,
    data: { budgets }
  });
});

// Get calculated spending status.
exports.getBudgetStatus = asyncHandler(async (req, res) => {
  const month = req.query.month || currentMonth();

  const data = await getBudgetStatusForMonth(
    req.user._id,
    month
  );

  res.status(200).json({
    success: true,
    data
  });
});

// Delete a budget belonging to the logged-in user.
exports.deleteBudget = asyncHandler(async (req, res) => {
  const deleted = await Budget.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!deleted) {
    throw new AppError('Budget not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Budget deleted'
  });
});