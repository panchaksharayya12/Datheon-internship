export const APP_NAME = 'FinFlow';
export const APP_TAGLINE = 'Personal Finance';

export const DEVELOPER = {
  name: 'Panchaksharayya',
  githubUsername: 'panchaksharayya12',
  githubUrl: 'https://github.com/panchaksharayya12',
};

export const STORAGE_KEY = 'finflow_transactions_v1';
export const SETTINGS_KEY = 'finflow_settings_v1';

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investments',
  'Other',
];

export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transport',
  'Bills',
  'Entertainment',
  'Healthcare',
  'Education',
  'Other',
];

export const ALL_CATEGORIES = Array.from(
  new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES])
);

export const CATEGORY_COLORS = {
  Food: '#F43F5E',
  Shopping: '#8B5CF6',
  Transport: '#0EA5E9',
  Bills: '#F59E0B',
  Entertainment: '#EC4899',
  Healthcare: '#14B8A6',
  Education: '#4F46E5',
  Salary: '#10B981',
  Freelance: '#059669',
  Business: '#2563EB',
  Investments: '#0D9488',
  Other: '#64748B',
};

export const CATEGORY_BG_COLORS = {
  Food: '#FFF1F2',
  Shopping: '#F5F3FF',
  Transport: '#F0F9FF',
  Bills: '#FFFBEB',
  Entertainment: '#FDF2F8',
  Healthcare: '#F0FDFA',
  Education: '#EEF2FF',
  Salary: '#ECFDF5',
  Freelance: '#ECFDF5',
  Business: '#EFF6FF',
  Investments: '#F0FDFA',
  Other: '#F1F5F9',
};

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', label: 'US Dollar', locale: 'en-US' },
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee', locale: 'en-IN' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro', locale: 'en-IE' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound', locale: 'en-GB' },
};

export const DEFAULT_CURRENCY = 'USD';

export const MAX_TRANSACTION_AMOUNT = 99999999.99;
export const MAX_TITLE_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 300;
export const SAVINGS_TARGET_RATE = 20;

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'income', label: 'Income' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'reports', label: 'Reports' },
  { id: 'settings', label: 'Settings' },
];
