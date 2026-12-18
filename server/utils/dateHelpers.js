// Accepts only YYYY-MM-DD and returns a Date at 00:00 UTC.
// Returns null if the date is invalid.
const parseDateOnly = (value) => {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  // Reject impossible dates such as 2026-02-30.
  return date.toISOString().slice(0, 10) === value ? date : null;
};

// Converts YYYY-MM into a UTC start and exclusive end date.
const monthRange = (month) => {
  const [year, m] = month.split('-').map(Number);

  return {
    start: new Date(Date.UTC(year, m - 1, 1)),
    end: new Date(Date.UTC(year, m, 1))
  };
};

const currentMonth = () => {
  return new Date().toISOString().slice(0, 7);
};

module.exports = {
  parseDateOnly,
  monthRange,
  currentMonth
};