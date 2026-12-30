import { DEFAULT_CURRENCY, CURRENCIES, SETTINGS_KEY, STORAGE_KEY } from './constants.js';
import { normalizeTransaction, shiftMonth } from './calculations.js';
import { getCurrentYearMonth, getDaysInMonth } from './formatters.js';

function makeDate(yearMonth, desiredDay, maxDayCap = 28) {
  const maxForMonth = Math.min(getDaysInMonth(yearMonth), maxDayCap);
  const clampedDay = Math.max(1, Math.min(desiredDay, maxForMonth));
  return `${yearMonth}-${String(clampedDay).padStart(2, '0')}`;
}

function buildRecord(id, type, title, amount, category, date, description = '') {
  return {
    id,
    type,
    title,
    amount,
    category,
    date,
    description,
    createdAt: `${date}T10:00:00.000Z`,
  };
}

/**
 * Generates a realistic 6-month starter dataset anchored relative to the
 * user's current local year-month so Dashboard, Reports, and 6-month charts
 * immediately feel alive on first load.
 */
export function createSeedTransactions(anchorMonth = getCurrentYearMonth()) {
  const now = new Date();
  const currentMonth = getCurrentYearMonth(now);
  const currentCap = anchorMonth === currentMonth ? Math.max(1, now.getDate()) : 28;

  const m0 = anchorMonth;
  const m1 = shiftMonth(anchorMonth, -1);
  const m2 = shiftMonth(anchorMonth, -2);
  const m3 = shiftMonth(anchorMonth, -3);
  const m4 = shiftMonth(anchorMonth, -4);
  const m5 = shiftMonth(anchorMonth, -5);

  const records = [
    // Current month (m0)
    buildRecord(
      'seed-m0-01',
      'income',
      'Monthly Engineering Salary',
      4850.0,
      'Salary',
      makeDate(m0, 1, currentCap),
      'Direct deposit payroll'
    ),
    buildRecord(
      'seed-m0-02',
      'expense',
      'Apartment Rent & Maintenance',
      1380.0,
      'Bills',
      makeDate(m0, 2, currentCap),
      'Monthly lease and water fee'
    ),
    buildRecord(
      'seed-m0-03',
      'expense',
      'Whole Foods Weekly Groceries',
      164.85,
      'Food',
      makeDate(m0, 4, currentCap),
      'Fresh produce, grains, and pantry staples'
    ),
    buildRecord(
      'seed-m0-04',
      'expense',
      'Fiber Internet & Mobile Plan',
      89.99,
      'Bills',
      makeDate(m0, 6, currentCap),
      'Gigabit home broadband and cellular'
    ),
    buildRecord(
      'seed-m0-05',
      'income',
      'UI Design Freelance Sprint',
      920.5,
      'Freelance',
      makeDate(m0, 8, currentCap),
      'Component audit and landing page layout'
    ),
    buildRecord(
      'seed-m0-06',
      'expense',
      'City Metro Pass & Rideshare',
      78.4,
      'Transport',
      makeDate(m0, 9, currentCap),
      'Monthly transit card top-up and airport cab'
    ),
    buildRecord(
      'seed-m0-07',
      'expense',
      'Cloud Hosting & Learning Bundle',
      124.0,
      'Education',
      makeDate(m0, 11, currentCap),
      'Frontend architecture course and sandbox tools'
    ),
    buildRecord(
      'seed-m0-08',
      'expense',
      'Dental Checkup & Pharmacy',
      142.3,
      'Healthcare',
      makeDate(m0, 13, currentCap),
      'Routine cleaning and prescriptions'
    ),
    buildRecord(
      'seed-m0-09',
      'expense',
      'Ergonomic Keyboard & Cable Kit',
      189.99,
      'Shopping',
      makeDate(m0, 15, currentCap),
      'Desk upgrade for remote work setup'
    ),
    buildRecord(
      'seed-m0-10',
      'expense',
      'Electricity & Gas Utility',
      118.45,
      'Bills',
      makeDate(m0, 17, currentCap),
      'Monthly metered energy billing'
    ),
    buildRecord(
      'seed-m0-11',
      'income',
      'Index Fund Quarterly Dividend',
      214.75,
      'Investments',
      makeDate(m0, 19, currentCap),
      'Automated dividend payout'
    ),
    buildRecord(
      'seed-m0-12',
      'expense',
      'Weekend Cinema & Streaming',
      62.5,
      'Entertainment',
      makeDate(m0, 21, currentCap),
      'Movie tickets plus music and video subscriptions'
    ),
    buildRecord(
      'seed-m0-13',
      'expense',
      'Team Coffee & Bistro Dinner',
      94.2,
      'Food',
      makeDate(m0, 23, currentCap),
      'Dinner with colleagues and specialty coffee beans'
    ),
    buildRecord(
      'seed-m0-14',
      'expense',
      'Grocery Restock & Household Items',
      131.6,
      'Food',
      makeDate(m0, 26, currentCap),
      'Mid-week market run'
    ),

    // Previous month (m1)
    buildRecord('seed-m1-01', 'income', 'Monthly Engineering Salary', 4850.0, 'Salary', makeDate(m1, 1), 'Direct deposit payroll'),
    buildRecord('seed-m1-02', 'income', 'API Integration Consulting', 680.0, 'Freelance', makeDate(m1, 14), 'Webhook troubleshooting milestone'),
    buildRecord('seed-m1-03', 'expense', 'Apartment Rent & Maintenance', 1380.0, 'Bills', makeDate(m1, 2), 'Monthly lease and water fee'),
    buildRecord('seed-m1-04', 'expense', 'Groceries & Dining Out', 412.6, 'Food', makeDate(m1, 9), 'Combined monthly food expenses'),
    buildRecord('seed-m1-05', 'expense', 'Electric, Internet & Mobile', 203.4, 'Bills', makeDate(m1, 12), 'Utility and telecom bundle'),
    buildRecord('seed-m1-06', 'expense', 'Winter Jacket & Running Shoes', 248.9, 'Shopping', makeDate(m1, 16), 'Seasonal wardrobe replacement'),
    buildRecord('seed-m1-07', 'expense', 'Transit Pass & Fuel', 112.75, 'Transport', makeDate(m1, 19), 'Commute and weekend drive'),
    buildRecord('seed-m1-08', 'expense', 'Annual Technical Book Set', 86.0, 'Education', makeDate(m1, 22), 'System design and React testing books'),
    buildRecord('seed-m1-09', 'expense', 'Concert Tickets & Subscriptions', 118.2, 'Entertainment', makeDate(m1, 25), 'Live acoustic show and streaming plans'),

    // 2 months ago (m2)
    buildRecord('seed-m2-01', 'income', 'Monthly Engineering Salary', 4650.0, 'Salary', makeDate(m2, 1), 'Direct deposit payroll'),
    buildRecord('seed-m2-02', 'income', 'Side Project SaaS Payout', 410.25, 'Business', makeDate(m2, 18), 'Monthly Stripe payout'),
    buildRecord('seed-m2-03', 'expense', 'Apartment Rent & Maintenance', 1380.0, 'Bills', makeDate(m2, 2), 'Monthly lease'),
    buildRecord('seed-m2-04', 'expense', 'Groceries & Local Cafes', 368.15, 'Food', makeDate(m2, 10), 'Home cooking and weekend brunch'),
    buildRecord('seed-m2-05', 'expense', 'Electric, Internet & Mobile', 194.8, 'Bills', makeDate(m2, 12), 'Monthly utilities'),
    buildRecord('seed-m2-06', 'expense', 'Train Tickets & Local Transit', 148.5, 'Transport', makeDate(m2, 15), 'Intercity visit'),
    buildRecord('seed-m2-07', 'expense', 'Optometrist Exam & Contacts', 175.0, 'Healthcare', makeDate(m2, 20), 'Annual eye exam'),
    buildRecord('seed-m2-08', 'expense', 'Home Office Lamp & Organizer', 132.4, 'Shopping', makeDate(m2, 24), 'Workspace accessories'),
    buildRecord('seed-m2-09', 'expense', 'Streaming & Board Game Night', 74.9, 'Entertainment', makeDate(m2, 27), 'Monthly entertainment'),

    // 3 months ago (m3)
    buildRecord('seed-m3-01', 'income', 'Monthly Engineering Salary', 4650.0, 'Salary', makeDate(m3, 1), 'Direct deposit payroll'),
    buildRecord('seed-m3-02', 'expense', 'Apartment Rent & Utilities', 1568.2, 'Bills', makeDate(m3, 3), 'Rent, water, power, internet'),
    buildRecord('seed-m3-03', 'expense', 'Groceries & Takeout', 445.75, 'Food', makeDate(m3, 11), 'Monthly dining and market'),
    buildRecord('seed-m3-04', 'expense', 'Flight & Rideshare', 389.0, 'Transport', makeDate(m3, 17), 'Round-trip conference travel'),
    buildRecord('seed-m3-05', 'expense', 'Conference Workshop Pass', 210.0, 'Education', makeDate(m3, 19), 'Hands-on testing workshop'),
    buildRecord('seed-m3-06', 'expense', 'Clothing & Backpack', 196.45, 'Shopping', makeDate(m3, 25), 'Travel essentials'),

    // 4 months ago (m4)
    buildRecord('seed-m4-01', 'income', 'Monthly Engineering Salary', 4650.0, 'Salary', makeDate(m4, 1), 'Direct deposit payroll'),
    buildRecord('seed-m4-02', 'income', 'Dividend Reinvestment Distribution', 188.4, 'Investments', makeDate(m4, 19), 'ETF cash distribution'),
    buildRecord('seed-m4-03', 'expense', 'Apartment Rent & Utilities', 1544.9, 'Bills', makeDate(m4, 2), 'Rent and monthly bills'),
    buildRecord('seed-m4-04', 'expense', 'Groceries & Meal Prep', 352.3, 'Food', makeDate(m4, 9), 'Weekly markets'),
    buildRecord('seed-m4-05', 'expense', 'Metro Card & Commute', 84.0, 'Transport', makeDate(m4, 14), 'Monthly transit'),
    buildRecord('seed-m4-06', 'expense', 'Sports Club & Cinema', 92.6, 'Entertainment', makeDate(m4, 22), 'Leisure and movies'),

    // 5 months ago (m5)
    buildRecord('seed-m5-01', 'income', 'Monthly Engineering Salary', 4500.0, 'Salary', makeDate(m5, 1), 'Direct deposit payroll'),
    buildRecord('seed-m5-02', 'income', 'Landing Page Freelance Project', 540.0, 'Freelance', makeDate(m5, 16), 'Static site redesign'),
    buildRecord('seed-m5-03', 'expense', 'Apartment Rent & Utilities', 1538.5, 'Bills', makeDate(m5, 2), 'Rent and recurring bills'),
    buildRecord('seed-m5-04', 'expense', 'Groceries & Restaurants', 398.4, 'Food', makeDate(m5, 10), 'Monthly food budget'),
    buildRecord('seed-m5-05', 'expense', 'Phone Replacement Accessory', 158.0, 'Shopping', makeDate(m5, 14), 'Charger and case'),
    buildRecord('seed-m5-06', 'expense', 'Health Insurance Co-pay', 110.0, 'Healthcare', makeDate(m5, 21), 'Clinic visit'),
    buildRecord('seed-m5-07', 'expense', 'Transit & Rideshare', 96.25, 'Transport', makeDate(m5, 24), 'City travel'),
  ];

  return records;
}

export function loadTransactions() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { transactions: createSeedTransactions(), seeded: true, warning: null };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createSeedTransactions();
      saveTransactions(seeded);
      return { transactions: seeded, seeded: true, warning: null };
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        transactions: [],
        seeded: false,
        warning:
          'Saved transaction data had an unexpected format and was cleared safely.',
      };
    }

    const valid = [];
    let droppedCount = 0;

    for (let i = 0; i < parsed.length; i += 1) {
      const clean = normalizeTransaction(parsed[i]);
      if (clean) {
        const { amountCents, ...publicTx } = clean;
        valid.push({
          ...publicTx,
          id: publicTx.id || `recovered-${i}-${Date.now()}`,
        });
      } else {
        droppedCount += 1;
      }
    }

    const warning =
      droppedCount > 0
        ? `${droppedCount} malformed record${droppedCount === 1 ? '' : 's'} were skipped while loading your history.`
        : null;

    return { transactions: valid, seeded: false, warning };
  } catch {
    return {
      transactions: [],
      seeded: false,
      warning:
        'Could not parse saved transaction data. Started with an empty ledger so you can continue safely.',
    };
  }
}

export function saveTransactions(transactions) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ok: false, error: 'Browser storage is unavailable.' };
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Unable to save changes to localStorage (storage may be full or blocked).',
    };
  }
}

export function loadSettings() {
  const defaults = { currency: DEFAULT_CURRENCY };
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaults;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const currency =
      parsed && typeof parsed.currency === 'string' && CURRENCIES[parsed.currency]
        ? parsed.currency
        : DEFAULT_CURRENCY;
    return { currency };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ok: false };
  }
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function exportTransactionsToJson(transactions, currency = DEFAULT_CURRENCY) {
  const payload = {
    app: 'FinFlow',
    exportedAt: new Date().toISOString(),
    currency,
    count: transactions.length,
    transactions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `finflow-transactions-${stamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function estimateStorageBytes(key = STORAGE_KEY) {
  if (typeof window === 'undefined' || !window.localStorage) return 0;
  try {
    const raw = window.localStorage.getItem(key) || '';
    return new Blob([raw]).size;
  } catch {
    return 0;
  }
}
