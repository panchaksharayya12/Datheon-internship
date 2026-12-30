const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const orderDateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatCurrency(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return currencyFormatter.format(0);
  return currencyFormatter.format(num);
}

export function formatOrderDate(date = new Date()) {
  const instance = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(instance.getTime())) return '';
  return orderDateFormatter.format(instance);
}

export function generateOrderNumber(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `AUR-${y}${m}${d}-${suffix}`;
}

export function formatRating(rate) {
  const num = Number(rate);
  if (!Number.isFinite(num)) return '0.0';
  return num.toFixed(1);
}
