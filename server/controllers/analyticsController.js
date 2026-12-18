
const asyncHandler = require('../utils/asyncHandler');
const { currentMonth } = require('../utils/dateHelpers');

const {
  getSummary,
  getCategoryBreakdown,
  getTrends
} = require('../services/analyticsService');

exports.summary = asyncHandler(async (req, res) => {
  const data = await getSummary(
    req.user._id,
    req.query.month || currentMonth()
  );

  res.status(200).json({ success: true, data });
});

exports.categories = asyncHandler(async (req, res) => {
  const data = await getCategoryBreakdown(
    req.user._id,
    req.query.month || currentMonth(),
    req.query.type || 'expense'
  );

  res.status(200).json({ success: true, data });
});

exports.trends = asyncHandler(async (req, res) => {
  const months = parseInt(req.query.months, 10) || 6;

  const data = await getTrends(
    req.user._id,
    req.query.month || currentMonth(),
    months
  );

  res.status(200).json({ success: true, data });
});
