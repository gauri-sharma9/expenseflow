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

export const formatINR = (paise) => inr.format(paise / 100);

export const paiseToRupees = (paise) =>
  (paise / 100).toFixed(2);

export const formatDate = (iso) =>
  dateFmt.format(new Date(iso));