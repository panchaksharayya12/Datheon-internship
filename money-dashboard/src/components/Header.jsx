import { Menu, Plus, Search, X } from 'lucide-react';
import MonthSelector from './MonthSelector.jsx';
import { DEVELOPER } from '../utils/constants.js';
import { formatMonthLabel } from '../utils/formatters.js';

const PAGE_COPY = {
  dashboard: (monthLabel) => ({
    title: `Welcome back, ${DEVELOPER.name}`,
    subtitle: `Financial overview for ${monthLabel}`,
  }),
  transactions: (monthLabel) => ({
    title: 'Transactions',
    subtitle: `Full cash flow ledger scoped to ${monthLabel}`,
  }),
  income: (monthLabel) => ({
    title: 'Income',
    subtitle: `Track every earning source in ${monthLabel}`,
  }),
  expenses: (monthLabel) => ({
    title: 'Expenses',
    subtitle: `Analyze your outflows across categories in ${monthLabel}`,
  }),
  reports: (monthLabel) => ({
    title: 'Reports & Insights',
    subtitle: `6-month cash flow performance ending ${monthLabel}`,
  }),
  settings: () => ({
    title: 'Settings',
    subtitle: 'Manage display currency, JSON backups, and local storage',
  }),
};

export default function Header({
  activePage,
  selectedMonth,
  onSelectMonth,
  searchQuery,
  onSearchChange,
  onAddTransaction,
  onOpenMenu,
}) {
  const monthLabel = formatMonthLabel(selectedMonth, 'long');
  const copyFn = PAGE_COPY[activePage] || PAGE_COPY.dashboard;
  const { title, subtitle } = copyFn(monthLabel);

  return (
    <header className="top-header">
      <div className="top-header-inner">
        <div className="header-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <div className="header-title-block">
            <h1 className="header-title">{title}</h1>
            <p className="header-subtitle">{subtitle}</p>
          </div>
        </div>

        <div className="header-controls">
          <MonthSelector selectedMonth={selectedMonth} onChange={onSelectMonth} />

          <div className="header-search">
            <Search size={15} className="header-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="header-search-input"
              placeholder="Search transactions..."
              aria-label="Search transactions"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="header-search-clear"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddTransaction}
          >
            <Plus size={17} strokeWidth={2.5} />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>
    </header>
  );
}
