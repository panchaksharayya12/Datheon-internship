import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_TRANSACTION_AMOUNT,
} from './constants.js';

const YEAR_MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;
const ISO_DATE_RE = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const STRICT_NUMBER_RE = /^[+-]?\d+(\.\d+)?$/;
const UP_TO_TWO_DECIMALS_RE = /^\d+(\.\d{1,2})?$/;

const SHORT_MONTHS = [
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

const LONG_MONTHS = [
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

function normalizeZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

function parseNumericValue(value) {
  if (typeof value === 'boolean' || value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || !STRICT_NUMBER_RE.test(trimmed)) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/**
 * Checks whether a value is a valid YYYY-MM string.
 */
export function isValidYearMonth(value) {
  return typeof value === 'string' && YEAR_MONTH_RE.test(value.trim());
}

/**
 * Checks whether a value is a real calendar date in YYYY-MM-DD format.
 */
export function isValidDateString(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  const match = ISO_DATE_RE.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));

  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

/**
 * Shifts a YYYY-MM string by a signed integer number of months.
 */
export function shiftMonth(yearMonth, delta) {
  if (!isValidYearMonth(yearMonth) || !Number.isInteger(delta)) {
    return '';
  }
  const [yearStr, monthStr] = yearMonth.trim().split('-');
  const totalMonths = Number(yearStr) * 12 + (Number(monthStr) - 1) + delta;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = ((totalMonths % 12) + 12) % 12;
  return `${String(nextYear).padStart(4, '0')}-${String(nextMonth + 1).padStart(2, '0')}`;
}

/**
 * Returns an ascending array of YYYY-MM strings ending at endYearMonth.
 */
export function getPreviousMonths(endYearMonth, count = 6) {
  if (!isValidYearMonth(endYearMonth) || !Number.isInteger(count) || count <= 0) {
    return [];
  }
  const months = [];
  for (let offset = -(count - 1); offset <= 0; offset += 1) {
    months.push(shiftMonth(endYearMonth, offset));
  }
  return months;
}

function getMonthDisplayLabel(yearMonth) {
  const [yearStr, monthStr] = yearMonth.split('-');
  const monthIdx = Number(monthStr) - 1;
  return {
    label: `${SHORT_MONTHS[monthIdx]} ${yearStr}`,
    longLabel: `${LONG_MONTHS[monthIdx]} ${yearStr}`,
    shortLabel: SHORT_MONTHS[monthIdx],
  };
}

/**
 * Validates that a transaction amount is strictly positive, finite,
 * bounded, and has at most 2 decimal places.
 */
export function isValidTransactionAmount(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || !UP_TO_TWO_DECIMALS_RE.test(trimmed)) {
      return false;
    }
  }
  const parsed = parseNumericValue(value);
  if (parsed === null || parsed <= 0 || parsed > MAX_TRANSACTION_AMOUNT) {
    return false;
  }
  const scaled = parsed * 100;
  return Math.abs(scaled - Math.round(scaled)) < 1e-6;
}

/**
 * Converts a finite numeric amount to integer cents to avoid float drift.
 * Returns null if input is malformed.
 */
export function toCents(value) {
  const parsed = parseNumericValue(value);
  if (parsed === null) return null;
  const adjusted = Math.round((parsed + Math.sign(parsed) * 1e-9) * 100);
  return normalizeZero(adjusted);
}

/**
 * Converts integer cents back to an exact 2-decimal currency number.
 */
export function fromCents(cents) {
  if (typeof cents !== 'number' || !Number.isFinite(cents)) {
    return 0;
  }
  return normalizeZero(Number((cents / 100).toFixed(2)));
}

/**
 * Sanitizes a single raw transaction record. Returns null if malformed.
 */
export function normalizeTransaction(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const rawType = typeof raw.type === 'string' ? raw.type.trim().toLowerCase() : '';
  if (rawType !== 'income' && rawType !== 'expense') {
    return null;
  }

  if (!isValidTransactionAmount(raw.amount)) {
    return null;
  }

  const rawDate = typeof raw.date === 'string' ? raw.date.trim() : '';
  if (!isValidDateString(rawDate)) {
    return null;
  }

  const amountCents = toCents(raw.amount);
  if (amountCents === null || amountCents <= 0) {
    return null;
  }

  const rawCategory =
    typeof raw.category === 'string' && raw.category.trim()
      ? raw.category.trim()
      : 'Other';
  const rawTitle =
    typeof raw.title === 'string' ? raw.title.trim().slice(0, MAX_TITLE_LENGTH) : '';
  const rawDescription =
    typeof raw.description === 'string'
      ? raw.description.trim().slice(0, MAX_DESCRIPTION_LENGTH)
      : '';

  return {
    id: raw.id !== undefined && raw.id !== null ? String(raw.id) : '',
    type: rawType,
    title: rawTitle,
    amount: fromCents(amountCents),
    amountCents,
    category: rawCategory,
    date: rawDate,
    description: rawDescription,
    createdAt: raw.createdAt !== undefined ? raw.createdAt : '',
  };
}

/**
 * Rounds category percentages to 1 decimal place using largest-remainder
 * allocation so that non-empty distributions always sum to exactly 100.0%.
 */
function buildCategoryBreakdown(categoryMap, totalCents) {
  const entries = Array.from(categoryMap.entries()).map(([category, data]) => ({
    category,
    cents: data.cents,
    amount: fromCents(data.cents),
    count: data.count,
    percentage: 0,
  }));

  entries.sort((a, b) => {
    if (b.cents !== a.cents) return b.cents - a.cents;
    return a.category.localeCompare(b.category);
  });

  if (totalCents <= 0 || entries.length === 0) {
    return entries;
  }

  const exactTenths = entries.map((item) => (item.cents * 1000) / totalCents);
  const floored = exactTenths.map((val) => Math.floor(val));
  const remainderSum = 1000 - floored.reduce((acc, n) => acc + n, 0);

  const rankedIndices = entries
    .map((item, idx) => ({
      idx,
      remainder: exactTenths[idx] - floored[idx],
      cents: item.cents,
    }))
    .sort((a, b) => {
      if (b.remainder !== a.remainder) return b.remainder - a.remainder;
      return b.cents - a.cents;
    });

  for (let i = 0; i < remainderSum && i < rankedIndices.length; i += 1) {
    floored[rankedIndices[i].idx] += 1;
  }

  return entries.map((item, idx) => ({
    ...item,
    percentage: normalizeZero(floored[idx] / 10),
  }));
}

function computeSavingsRate(balanceCents, totalIncomeCents) {
  if (totalIncomeCents <= 0) return 0;
  return normalizeZero(Math.round(((balanceCents / totalIncomeCents) * 100) * 10) / 10);
}

function compareTransactionsDesc(a, b) {
  if (a.date !== b.date) {
    return b.date.localeCompare(a.date);
  }
  const createdA = String(a.createdAt || '');
  const createdB = String(b.createdAt || '');
  if (createdA !== createdB) {
    return createdB.localeCompare(createdA);
  }
  return String(b.id || '').localeCompare(String(a.id || ''));
}

/**
 * Pure financial aggregation engine for a single selectedMonth (YYYY-MM).
 * Uses integer cents internally to avoid IEEE-754 floating-point drift,
 * ignores invalid records safely, and strictly scopes monthly KPIs and
 * category distributions to selectedMonth.
 */
export function summariseTransactions(transactions, selectedMonth) {
  const safeList = Array.isArray(transactions) ? transactions : [];
  const validMonth = isValidYearMonth(selectedMonth) ? selectedMonth.trim() : '';

  const normalized = [];
  for (let i = 0; i < safeList.length; i += 1) {
    const clean = normalizeTransaction(safeList[i]);
    if (clean) normalized.push(clean);
  }

  const comparisonMonths = validMonth ? getPreviousMonths(validMonth, 6) : [];
  const monthBuckets = new Map();
  for (let i = 0; i < comparisonMonths.length; i += 1) {
    monthBuckets.set(comparisonMonths[i], {
      incomeCents: 0,
      expensesCents: 0,
      transactionCount: 0,
    });
  }

  const filteredTransactions = [];
  const expenseCategories = new Map();
  const incomeCategories = new Map();

  let totalIncomeCents = 0;
  let totalExpensesCents = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (let i = 0; i < normalized.length; i += 1) {
    const tx = normalized[i];
    const txMonth = tx.date.slice(0, 7);

    if (monthBuckets.has(txMonth)) {
      const bucket = monthBuckets.get(txMonth);
      bucket.transactionCount += 1;
      if (tx.type === 'income') {
        bucket.incomeCents += tx.amountCents;
      } else {
        bucket.expensesCents += tx.amountCents;
      }
    }

    if (validMonth && txMonth === validMonth) {
      const { amountCents, ...publicTx } = tx;
      filteredTransactions.push(publicTx);

      if (tx.type === 'income') {
        totalIncomeCents += amountCents;
        incomeCount += 1;
        const prev = incomeCategories.get(tx.category) || { cents: 0, count: 0 };
        incomeCategories.set(tx.category, {
          cents: prev.cents + amountCents,
          count: prev.count + 1,
        });
      } else {
        totalExpensesCents += amountCents;
        expenseCount += 1;
        const prev = expenseCategories.get(tx.category) || { cents: 0, count: 0 };
        expenseCategories.set(tx.category, {
          cents: prev.cents + amountCents,
          count: prev.count + 1,
        });
      }
    }
  }

  filteredTransactions.sort(compareTransactionsDesc);

  const balanceCents = totalIncomeCents - totalExpensesCents;
  const savingsRate = computeSavingsRate(balanceCents, totalIncomeCents);

  const monthlyComparison = comparisonMonths.map((month) => {
    const bucket = monthBuckets.get(month);
    const bBalanceCents = bucket.incomeCents - bucket.expensesCents;
    const names = getMonthDisplayLabel(month);
    return {
      month,
      label: names.label,
      shortLabel: names.shortLabel,
      income: fromCents(bucket.incomeCents),
      expenses: fromCents(bucket.expensesCents),
      balance: fromCents(bBalanceCents),
      incomeCents: bucket.incomeCents,
      expensesCents: bucket.expensesCents,
      balanceCents: bBalanceCents,
      savingsRate: computeSavingsRate(bBalanceCents, bucket.incomeCents),
      transactionCount: bucket.transactionCount,
    };
  });

  const prevMonthBucket =
    monthlyComparison.length >= 2
      ? monthlyComparison[monthlyComparison.length - 2]
      : null;

  return {
    selectedMonth: validMonth,
    totalIncome: fromCents(totalIncomeCents),
    totalExpenses: fromCents(totalExpensesCents),
    balance: fromCents(balanceCents),
    savingsRate,
    categoryDistribution: buildCategoryBreakdown(expenseCategories, totalExpensesCents),
    incomeByCategory: buildCategoryBreakdown(incomeCategories, totalIncomeCents),
    monthlyComparison,
    filteredTransactions,
    transactionCount: filteredTransactions.length,
    incomeCount,
    expenseCount,
    previousMonth: prevMonthBucket
      ? {
          month: prevMonthBucket.month,
          label: prevMonthBucket.label,
          totalIncome: prevMonthBucket.income,
          totalExpenses: prevMonthBucket.expenses,
          balance: prevMonthBucket.balance,
          savingsRate: prevMonthBucket.savingsRate,
          transactionCount: prevMonthBucket.transactionCount,
        }
      : null,
  };
}

/**
 * Computes a month-over-month delta descriptor when previous month data exists.
 */
export function calculateMonthDelta(currentValue, previousValue, hasPreviousData) {
  if (!hasPreviousData) return null;
  const currentCents = toCents(currentValue);
  const prevCents = toCents(previousValue);
  if (currentCents === null || prevCents === null) return null;

  const diffCents = currentCents - prevCents;
  if (prevCents === 0) {
    if (diffCents === 0) {
      return { percent: 0, diff: 0, direction: 'flat', label: '0.0% vs prev month' };
    }
    return {
      percent: null,
      diff: fromCents(diffCents),
      direction: diffCents > 0 ? 'up' : 'down',
      label: 'New vs prev month',
    };
  }

  const pct = normalizeZero(
    Math.round(((diffCents / Math.abs(prevCents)) * 100) * 10) / 10
  );
  const direction = pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat';
  const sign = pct > 0 ? '+' : '';
  return {
    percent: pct,
    diff: fromCents(diffCents),
    direction,
    label: `${sign}${pct.toFixed(1)}% vs prev month`,
  };
}

/**
 * Validates form input for adding or editing a transaction.
 */
export function validateTransactionInput(input) {
  const errors = {};
  const type = input?.type === 'income' ? 'income' : 'expense';
  const allowedCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const title = typeof input?.title === 'string' ? input.title.trim() : '';
  if (!title) {
    errors.title = 'Please enter a transaction title.';
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  }

  const rawAmount = input?.amount;
  if (rawAmount === '' || rawAmount === null || rawAmount === undefined) {
    errors.amount = 'Please enter an amount.';
  } else if (!isValidTransactionAmount(rawAmount)) {
    const parsed = parseNumericValue(rawAmount);
    if (parsed !== null && parsed <= 0) {
      errors.amount = 'Amount must be greater than zero.';
    } else if (parsed !== null && parsed > MAX_TRANSACTION_AMOUNT) {
      errors.amount = 'Amount exceeds the maximum supported limit.';
    } else {
      errors.amount = 'Enter a valid positive number with up to 2 decimal places.';
    }
  }

  const category = typeof input?.category === 'string' ? input.category.trim() : '';
  if (!category || !allowedCategories.includes(category)) {
    errors.category = 'Please choose a valid category.';
  }

  const date = typeof input?.date === 'string' ? input.date.trim() : '';
  if (!date) {
    errors.date = 'Please select a transaction date.';
  } else if (!isValidDateString(date)) {
    errors.date = 'Please select a valid calendar date.';
  }

  const description =
    typeof input?.description === 'string' ? input.description.trim() : '';
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    value: valid
      ? {
          type,
          title,
          amount: fromCents(toCents(rawAmount)),
          category,
          date,
          description,
        }
      : null,
  };
}
