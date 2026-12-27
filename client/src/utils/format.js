const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
});

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const monthLabelFmt = new Intl.DateTimeFormat('en-IN', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const shortMonthFmt = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: '2-digit',
  timeZone: 'UTC',
});

export const formatINR = (paise) => inr.format(paise / 100);

export const paiseToRupees = (paise) =>
  (paise / 100).toFixed(2);

export const formatDate = (iso) =>
  dateFmt.format(new Date(iso));

export const currentMonthKey = () =>
  new Date().toISOString().slice(0, 7);

export const shiftMonthKey = (monthKey, delta) => {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + delta, 1))
    .toISOString()
    .slice(0, 7);
};

export const formatMonthLabel = (monthKey) => {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || '';
  const [year, month] = monthKey.split('-').map(Number);
  return monthLabelFmt.format(new Date(Date.UTC(year, month - 1, 1)));
};

export const formatShortMonth = (monthKey) => {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || '';
  const [year, month] = monthKey.split('-').map(Number);
  return shortMonthFmt.format(new Date(Date.UTC(year, month - 1, 1)));
};