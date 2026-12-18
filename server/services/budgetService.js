const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { monthRange } = require('../utils/dateHelpers');
const { computeBudgetStatus } = require('../utils/budgetStatus');

const getBudgetStatusForMonth = async (userId, month) => {
  const { start, end } = monthRange(month);

  const [budgets, spending] = await Promise.all([
    Budget.find({ userId, month }).sort({ category: 1 }),

    Transaction.aggregate([
      {
        $match: {
          userId,
          type: 'expense',
          date: { $gte: start, $lt: end }
        }
      },
      {
        $group: {
          _id: '$category',
          spentPaise: { $sum: '$amountPaise' }
        }
      }
    ])
  ]);

  const spentByCategory = new Map(
    spending.map((s) => [s._id, s.spentPaise])
  );

  const result = budgets.map((b) => ({
    _id: b._id,
    category: b.category,
    month: b.month,
    limitPaise: b.limitPaise,
    ...computeBudgetStatus(
      b.limitPaise,
      spentByCategory.get(b.category) || 0
    )
  }));

  const budgeted = new Set(budgets.map((b) => b.category));

  const unbudgeted = spending
    .filter((s) => !budgeted.has(s._id))
    .map((s) => ({
      category: s._id,
      spentPaise: s.spentPaise
    }))
    .sort((a, b) => b.spentPaise - a.spentPaise);

  return { month, budgets: result, unbudgeted };
};

module.exports = { getBudgetStatusForMonth };