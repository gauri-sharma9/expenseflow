
const Transaction = require('../models/Transaction');
const { monthRange, lastNMonths } = require('../utils/dateHelpers');

const amountOf = (rows, type) =>
  rows.find((r) => r._id === type)?.totalPaise || 0;

const countOf = (rows, type) =>
  rows.find((r) => r._id === type)?.count || 0;

// Income, expenses and net balance for one month.
const getSummary = async (userId, month) => {
  const { start, end } = monthRange(month);

  const rows = await Transaction.aggregate([
    {
      $match: {
        userId,
        date: { $gte: start, $lt: end }
      }
    },
    {
      $group: {
        _id: '$type',
        totalPaise: { $sum: '$amountPaise' },
        count: { $sum: 1 }
      }
    }
  ]);

  const incomePaise = amountOf(rows, 'income');
  const expensePaise = amountOf(rows, 'expense');

  return {
    month,
    incomePaise,
    expensePaise,
    netPaise: incomePaise - expensePaise,
    incomeCount: countOf(rows, 'income'),
    expenseCount: countOf(rows, 'expense')
  };
};

// Category totals for one month, largest first.
const getCategoryBreakdown = async (userId, month, type = 'expense') => {
  const { start, end } = monthRange(month);

  const rows = await Transaction.aggregate([
    {
      $match: {
        userId,
        type,
        date: { $gte: start, $lt: end }
      }
    },
    {
      $group: {
        _id: '$category',
        totalPaise: { $sum: '$amountPaise' },
        count: { $sum: 1 }
      }
    },
    {
      $sort: {
        totalPaise: -1,
        _id: 1
      }
    },
    {
      $project: {
        _id: 0,
        category: '$_id',
        totalPaise: 1,
        count: 1
      }
    }
  ]);

  const grandTotal = rows.reduce(
    (sum, row) => sum + row.totalPaise,
    0
  );

  return {
    month,
    type,
    totalPaise: grandTotal,
    categories: rows.map((row) => ({
      ...row,
      percentOfTotal: grandTotal === 0
        ? 0
        : Math.round((row.totalPaise / grandTotal) * 1000) / 10
    }))
  };
};

// Monthly income and expenses for the last N months.
const getTrends = async (userId, endMonth, months = 6) => {
  const monthList = lastNMonths(endMonth, months);

  const start = monthRange(monthList[0]).start;
  const end = monthRange(endMonth).end;

  const rows = await Transaction.aggregate([
    {
      $match: {
        userId,
        date: { $gte: start, $lt: end }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m',
            date: '$date',
            timezone: 'UTC'
          }
        },
        incomePaise: {
          $sum: {
            $cond: [
              { $eq: ['$type', 'income'] },
              '$amountPaise',
              0
            ]
          }
        },
        expensePaise: {
          $sum: {
            $cond: [
              { $eq: ['$type', 'expense'] },
              '$amountPaise',
              0
            ]
          }
        }
      }
    }
  ]);

  const byMonth = new Map(rows.map((row) => [row._id, row]));

  return {
    endMonth,
    months: monthList.map((month) => {
      const row = byMonth.get(month);

      const incomePaise = row?.incomePaise || 0;
      const expensePaise = row?.expensePaise || 0;

      return {
        month,
        incomePaise,
        expensePaise,
        netPaise: incomePaise - expensePaise
      };
    })
  };
};

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getTrends
};
