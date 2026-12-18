const { monthRange } = require('./dateHelpers');
const escapeRegex = require('./escapeRegex');

// Always restrict the query to the logged-in user.
const buildTransactionFilter = (userId, query) => {
  const filter = { userId };

  if (query.type) {
    filter.type = query.type;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.month) {
    const { start, end } = monthRange(query.month);

    filter.date = {
      $gte: start,
      $lt: end
    };
  }

  if (query.search && query.search.trim()) {
    filter.description = {
      $regex: escapeRegex(query.search.trim()),
      $options: 'i'
    };
  }

  return filter;
};

module.exports = buildTransactionFilter;