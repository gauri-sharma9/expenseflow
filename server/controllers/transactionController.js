
const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { rupeesToPaise } = require('../utils/money');
const { parseDateOnly } = require('../utils/dateHelpers');
const buildTransactionFilter = require('../utils/transactionFilter');

// Only accept the fields that a transaction is allowed to contain.
const pickFields = (body) => ({
  type: body.type,
  amountPaise: rupeesToPaise(body.amount),
  category: body.category,
  description: body.description || '',
  date: parseDateOnly(body.date)
});

// Find a transaction only if it belongs to the logged-in user.
const findOwned = async (id, userId) => {
  const transaction = await Transaction.findOne({
    _id: id,
    userId
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  return transaction;
};

// CREATE
exports.createTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.create({
    ...pickFields(req.body),
    userId: req.user._id
  });

  res.status(201).json({
    success: true,
    data: { transaction }
  });
});

// READ ALL
exports.getTransactions = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const limit = Math.min(
    Math.max(parseInt(req.query.limit, 10) || 10, 1),
    100
  );

  const filter = buildTransactionFilter(req.user._id, req.query);

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ date: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Transaction.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    data: {
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  });
});

// READ ONE
exports.getTransaction = asyncHandler(async (req, res) => {
  const transaction = await findOwned(
    req.params.id,
    req.user._id
  );

  res.status(200).json({
    success: true,
    data: { transaction }
  });
});

// UPDATE
exports.updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await findOwned(
    req.params.id,
    req.user._id
  );

  transaction.set(pickFields(req.body));

  await transaction.save();

  res.status(200).json({
    success: true,
    data: { transaction }
  });
});

// DELETE
exports.deleteTransaction = asyncHandler(async (req, res) => {
  const deleted = await Transaction.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!deleted) {
    throw new AppError('Transaction not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Transaction deleted'
  });
});
