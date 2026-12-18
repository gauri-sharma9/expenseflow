
const parseDateOnly = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString().slice(0, 10) === value ? date : null;
};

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

// Move forward or backward by a number of months.
const shiftMonth = (month, delta) => {
  const [year, m] = month.split('-').map(Number);

  return new Date(
    Date.UTC(year, m - 1 + delta, 1)
  ).toISOString().slice(0, 7);
};

// Generate N months, oldest first.
const lastNMonths = (endMonth, n) =>
  Array.from(
    { length: n },
    (_, i) => shiftMonth(endMonth, i - (n - 1))
  );

module.exports = {
  parseDateOnly,
  monthRange,
  currentMonth,
  shiftMonth,
  lastNMonths
};
