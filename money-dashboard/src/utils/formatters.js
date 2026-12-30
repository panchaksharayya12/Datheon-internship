import { CURRENCIES, DEFAULT_CURRENCY } from './constants.js';
import { isValidDateString, isValidYearMonth, shiftMonth } from './calculations.js';

const LONG_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export { shiftMonth };

export function getCurrentYearMonth(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getDaysInMonth(yearMonth) {
  if (!isValidYearMonth(yearMonth)) return 30;
  const [year, month] = yearMonth.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}

export function getDefaultDateForMonth(yearMonth) {
  const now = new Date();
  const currentMonth = getCurrentYearMonth(now);
  if (!isValidYearMonth(yearMonth)) {
    const day = String(now.getDate()).padStart(2, '0');
    return `${currentMonth}-${day}`;
  }
  if (yearMonth === currentMonth) {
    const day = String(now.getDate()).padStart(2, '0');
    return `${yearMonth}-${day}`;
  }
  const maxDay = getDaysInMonth(yearMonth);
  const preferred = Math.min(15, maxDay);
  return `${yearMonth}-${String(preferred).padStart(2, '0')}`;
}

export function formatMonthLabel(yearMonth, style = 'long') {
  if (!isValidYearMonth(yearMonth)) return 'Invalid Month';
  const [yearStr, monthStr] = yearMonth.split('-');
  const idx = Number(monthStr) - 1;
  if (style === 'short') {
    return `${SHORT_MONTH_NAMES[idx]} ${yearStr}`;
  }
  if (style === 'monthOnly') {
    return SHORT_MONTH_NAMES[idx];
  }
  return `${LONG_MONTH_NAMES[idx]} ${yearStr}`;
}

export function formatDate(isoDate) {
  if (!isValidDateString(isoDate)) return isoDate || '—';
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const idx = Number(monthStr) - 1;
  return `${SHORT_MONTH_NAMES[idx]} ${Number(dayStr)}, ${yearStr}`;
}

export function getCurrencyMeta(currencyCode = DEFAULT_CURRENCY) {
  return CURRENCIES[currencyCode] || CURRENCIES[DEFAULT_CURRENCY];
}

export function formatCurrency(amount, currencyCode = DEFAULT_CURRENCY, options = {}) {
  const meta = getCurrencyMeta(currencyCode);
  const safeNum = Number.isFinite(amount) ? (Object.is(amount, -0) ? 0 : amount) : 0;
  const { compact = false, maximumFractionDigits, minimumFractionDigits } = options;

  if (compact && Math.abs(safeNum) >= 1000) {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: meta.code,
      notation: 'compact',
      maximumFractionDigits: Math.abs(safeNum) >= 100000 ? 1 : 1,
    }).format(safeNum);
  }

  const maxDigits = maximumFractionDigits !== undefined ? maximumFractionDigits : 2;
  const minDigits = minimumFractionDigits !== undefined ? minimumFractionDigits : 2;

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  }).format(safeNum);
}

export function formatSignedCurrency(amount, type, currencyCode = DEFAULT_CURRENCY) {
  const absFormatted = formatCurrency(Math.abs(amount || 0), currencyCode);
  if (type === 'income') {
    return `+${absFormatted}`;
  }
  return `−${absFormatted}`;
}

export function formatPercent(value, decimals = 1) {
  const safe = Number.isFinite(value) ? (Object.is(value, -0) ? 0 : value) : 0;
  return `${safe.toFixed(decimals)}%`;
}
