import { describe, expect, it } from 'vitest';
import {
  calculateMonthDelta,
  fromCents,
  getPreviousMonths,
  isValidDateString,
  isValidTransactionAmount,
  isValidYearMonth,
  shiftMonth,
  summariseTransactions,
  toCents,
  validateTransactionInput,
} from '../utils/calculations.js';

describe('cent conversion helpers', () => {
  it('converts classic floating-point values accurately without drift', () => {
    expect(toCents(0.1)).toBe(10);
    expect(toCents(0.2)).toBe(20);
    expect(fromCents(toCents(0.1) + toCents(0.2))).toBe(0.3);
    expect(toCents(19.99)).toBe(1999);
    expect(toCents(100.3)).toBe(10030);
    expect(toCents(1.005)).toBe(101);
  });

  it('rejects malformed numeric inputs safely', () => {
    expect(toCents('')).toBeNull();
    expect(toCents(null)).toBeNull();
    expect(toCents(undefined)).toBeNull();
    expect(toCents(NaN)).toBeNull();
    expect(toCents(Infinity)).toBeNull();
    expect(toCents('12abc')).toBeNull();
    expect(toCents(true)).toBeNull();
  });

  it('validates positive transaction amounts up to 2 decimal places', () => {
    expect(isValidTransactionAmount(19.99)).toBe(true);
    expect(isValidTransactionAmount('100.30')).toBe(true);
    expect(isValidTransactionAmount(0.01)).toBe(true);
    expect(isValidTransactionAmount(0)).toBe(false);
    expect(isValidTransactionAmount(-10)).toBe(false);
    expect(isValidTransactionAmount('10.123')).toBe(false);
    expect(isValidTransactionAmount(10.123)).toBe(false);
    expect(isValidTransactionAmount('abc')).toBe(false);
    expect(isValidTransactionAmount(NaN)).toBe(false);
    expect(isValidTransactionAmount(9999999999)).toBe(false);
  });
});

describe('date and month helpers', () => {
  it('validates YYYY-MM and real calendar YYYY-MM-DD dates', () => {
    expect(isValidYearMonth('2026-12')).toBe(true);
    expect(isValidYearMonth('2026-13')).toBe(false);
    expect(isValidYearMonth('26-12')).toBe(false);

    expect(isValidDateString('2026-12-30')).toBe(true);
    expect(isValidDateString('2024-02-29')).toBe(true);
    expect(isValidDateString('2026-02-29')).toBe(false);
    expect(isValidDateString('2026-02-31')).toBe(false);
    expect(isValidDateString('not-a-date')).toBe(false);
  });

  it('shifts months cleanly across year boundaries and builds 6-month windows', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(getPreviousMonths('2026-02', 6)).toEqual([
      '2025-09',
      '2025-10',
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ]);
  });
});

describe('summariseTransactions', () => {
  it('calculates income, expenses, positive balance, and savings rate', () => {
    const txs = [
      { id: '1', type: 'income', title: 'Salary', amount: 5000, category: 'Salary', date: '2026-12-01' },
      { id: '2', type: 'income', title: 'Freelance', amount: 1000, category: 'Freelance', date: '2026-12-10' },
      { id: '3', type: 'expense', title: 'Rent', amount: 1500, category: 'Bills', date: '2026-12-02' },
      { id: '4', type: 'expense', title: 'Groceries', amount: 300, category: 'Food', date: '2026-12-08' },
    ];

    const summary = summariseTransactions(txs, '2026-12');

    expect(summary.totalIncome).toBe(6000);
    expect(summary.totalExpenses).toBe(1800);
    expect(summary.balance).toBe(4200);
    expect(summary.savingsRate).toBe(70);
    expect(summary.transactionCount).toBe(4);
    expect(summary.incomeCount).toBe(2);
    expect(summary.expenseCount).toBe(2);
  });

  it('handles zero balance and negative deficit balance accurately', () => {
    const breakEven = [
      { id: '1', type: 'income', title: 'Pay', amount: 1200, category: 'Salary', date: '2026-12-01' },
      { id: '2', type: 'expense', title: 'Rent', amount: 1200, category: 'Bills', date: '2026-12-05' },
    ];
    const breakEvenSummary = summariseTransactions(breakEven, '2026-12');
    expect(breakEvenSummary.balance).toBe(0);
    expect(breakEvenSummary.savingsRate).toBe(0);

    const deficit = [
      { id: '1', type: 'income', title: 'Stipend', amount: 1000, category: 'Other', date: '2026-12-01' },
      { id: '2', type: 'expense', title: 'Medical', amount: 1250, category: 'Healthcare', date: '2026-12-05' },
    ];
    const deficitSummary = summariseTransactions(deficit, '2026-12');
    expect(deficitSummary.balance).toBe(-250);
    expect(deficitSummary.savingsRate).toBe(-25);
  });

  it('returns 0% savings rate when income is zero even with expenses', () => {
    const onlyExpenses = [
      { id: '1', type: 'expense', title: 'Coffee', amount: 4.5, category: 'Food', date: '2026-12-03' },
    ];
    const summary = summariseTransactions(onlyExpenses, '2026-12');
    expect(summary.totalIncome).toBe(0);
    expect(summary.totalExpenses).toBe(4.5);
    expect(summary.balance).toBe(-4.5);
    expect(summary.savingsRate).toBe(0);
  });

  it('strictly filters out transactions outside selectedMonth', () => {
    const txs = [
      { id: '1', type: 'income', title: 'Nov Salary', amount: 4000, category: 'Salary', date: '2026-11-01' },
      { id: '2', type: 'expense', title: 'Nov Rent', amount: 1500, category: 'Bills', date: '2026-11-02' },
      { id: '3', type: 'income', title: 'Dec Salary', amount: 5000, category: 'Salary', date: '2026-12-01' },
      { id: '4', type: 'expense', title: 'Dec Food', amount: 250, category: 'Food', date: '2026-12-05' },
      { id: '5', type: 'income', title: 'Jan Bonus', amount: 2000, category: 'Salary', date: '2027-01-01' },
    ];

    const summary = summariseTransactions(txs, '2026-12');
    expect(summary.totalIncome).toBe(5000);
    expect(summary.totalExpenses).toBe(250);
    expect(summary.balance).toBe(4750);
    expect(summary.filteredTransactions.map((t) => t.id)).toEqual(['4', '3']);
    expect(summary.categoryDistribution).toEqual([
      { category: 'Food', cents: 25000, amount: 250, count: 1, percentage: 100 },
    ]);
    expect(summary.previousMonth.month).toBe('2026-11');
    expect(summary.previousMonth.totalIncome).toBe(4000);
    expect(summary.previousMonth.totalExpenses).toBe(1500);
  });

  it('eliminates IEEE-754 floating-point drift across decimals', () => {
    const txs = [
      { id: '1', type: 'income', title: 'A', amount: 0.1, category: 'Other', date: '2026-12-01' },
      { id: '2', type: 'income', title: 'B', amount: 0.2, category: 'Other', date: '2026-12-02' },
      { id: '3', type: 'income', title: 'C', amount: 100.3, category: 'Salary', date: '2026-12-03' },
      { id: '4', type: 'expense', title: 'D', amount: 19.99, category: 'Shopping', date: '2026-12-04' },
      { id: '5', type: 'expense', title: 'E', amount: 0.01, category: 'Food', date: '2026-12-05' },
    ];

    const summary = summariseTransactions(txs, '2026-12');
    expect(summary.totalIncome).toBe(100.6);
    expect(summary.totalExpenses).toBe(20);
    expect(summary.balance).toBe(80.6);
  });

  it('sorts categoryDistribution descending and sums percentages cleanly to 100.0', () => {
    const txs = [
      { id: '1', type: 'expense', title: 'A', amount: 100, category: 'Food', date: '2026-12-01' },
      { id: '2', type: 'expense', title: 'B', amount: 100, category: 'Bills', date: '2026-12-02' },
      { id: '3', type: 'expense', title: 'C', amount: 100, category: 'Transport', date: '2026-12-03' },
    ];

    const summary = summariseTransactions(txs, '2026-12');
    expect(summary.categoryDistribution).toHaveLength(3);
    const pctSum = summary.categoryDistribution.reduce(
      (sum, item) => sum + Math.round(item.percentage * 10),
      0
    );
    expect(pctSum).toBe(1000);
    expect(summary.categoryDistribution[0].percentage).toBe(33.4);
    expect(summary.categoryDistribution[1].percentage).toBe(33.3);
    expect(summary.categoryDistribution[2].percentage).toBe(33.3);
  });

  it('builds a 6-month comparison window using real transactions', () => {
    const txs = [
      { id: '1', type: 'income', title: 'Jul', amount: 3000, category: 'Salary', date: '2026-07-01' },
      { id: '2', type: 'expense', title: 'Oct', amount: 900, category: 'Bills', date: '2026-10-05' },
      { id: '3', type: 'income', title: 'Dec', amount: 4500, category: 'Salary', date: '2026-12-01' },
      { id: '4', type: 'expense', title: 'Dec E', amount: 1500, category: 'Bills', date: '2026-12-03' },
      { id: '5', type: 'income', title: 'OutOfWindow', amount: 9999, category: 'Salary', date: '2026-01-01' },
    ];

    const summary = summariseTransactions(txs, '2026-12');
    expect(summary.monthlyComparison).toHaveLength(6);
    expect(summary.monthlyComparison.map((m) => m.month)).toEqual([
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ]);
    expect(summary.monthlyComparison[0].income).toBe(3000);
    expect(summary.monthlyComparison[3].expenses).toBe(900);
    expect(summary.monthlyComparison[3].balance).toBe(-900);
    expect(summary.monthlyComparison[5].income).toBe(4500);
    expect(summary.monthlyComparison[5].expenses).toBe(1500);
    expect(summary.monthlyComparison[5].balance).toBe(3000);
  });

  it('handles empty, null, non-array inputs, and malformed transaction records', () => {
    const empty = summariseTransactions([], '2026-12');
    expect(empty.totalIncome).toBe(0);
    expect(empty.totalExpenses).toBe(0);
    expect(empty.balance).toBe(0);
    expect(empty.savingsRate).toBe(0);
    expect(empty.categoryDistribution).toEqual([]);
    expect(empty.filteredTransactions).toEqual([]);
    expect(empty.monthlyComparison).toHaveLength(6);

    expect(summariseTransactions(null, '2026-12').transactionCount).toBe(0);
    expect(summariseTransactions('invalid', '2026-12').balance).toBe(0);

    const dirty = [
      null,
      undefined,
      42,
      { type: 'invalid', amount: 100, date: '2026-12-01' },
      { type: 'income', amount: 0, date: '2026-12-01' },
      { type: 'income', amount: -50, date: '2026-12-01' },
      { type: 'expense', amount: NaN, date: '2026-12-01' },
      { type: 'expense', amount: 'not-a-number', date: '2026-12-01' },
      { type: 'expense', amount: Infinity, date: '2026-12-01' },
      { type: 'expense', amount: 25.5, date: '2026-02-31' },
      { type: 'expense', amount: 25.5, date: 'bad-date' },
      { id: 'ok', type: 'income', amount: '150.25', category: 'Freelance', date: '2026-12-10' },
    ];

    const cleaned = summariseTransactions(dirty, '2026-12');
    expect(cleaned.totalIncome).toBe(150.25);
    expect(cleaned.totalExpenses).toBe(0);
    expect(cleaned.transactionCount).toBe(1);
    expect(cleaned.balance).toBe(150.25);
  });

  it('handles invalid selectedMonth without throwing', () => {
    const result = summariseTransactions(
      [{ type: 'income', amount: 500, date: '2026-12-01' }],
      'invalid'
    );
    expect(result.totalIncome).toBe(0);
    expect(result.monthlyComparison).toEqual([]);
  });
});

describe('calculateMonthDelta and validateTransactionInput', () => {
  it('computes month-over-month deltas accurately', () => {
    expect(calculateMonthDelta(1200, 1000, false)).toBeNull();
    expect(calculateMonthDelta(1200, 1000, true)?.percent).toBe(20);
    expect(calculateMonthDelta(800, 1000, true)?.direction).toBe('down');
    expect(calculateMonthDelta(500, 0, true)?.label).toBe('New vs prev month');
  });

  it('validates transaction form input and returns clean payload', () => {
    const bad = validateTransactionInput({
      type: 'expense',
      title: '   ',
      amount: '-5',
      category: 'Salary',
      date: '2026-02-30',
      description: '',
    });
    expect(bad.valid).toBe(false);
    expect(bad.errors.title).toBeTruthy();
    expect(bad.errors.amount).toBeTruthy();
    expect(bad.errors.category).toBeTruthy();
    expect(bad.errors.date).toBeTruthy();

    const good = validateTransactionInput({
      type: 'expense',
      title: '  Coffee  ',
      amount: '4.75',
      category: 'Food',
      date: '2026-12-14',
      description: '  Espresso  ',
    });
    expect(good.valid).toBe(true);
    expect(good.value).toEqual({
      type: 'expense',
      title: 'Coffee',
      amount: 4.75,
      category: 'Food',
      date: '2026-12-14',
      description: 'Espresso',
    });
  });
});
