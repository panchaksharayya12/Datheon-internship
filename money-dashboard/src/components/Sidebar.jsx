import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  LayoutDashboard,
  ListOrdered,
  Settings,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  APP_NAME,
  APP_TAGLINE,
  NAV_ITEMS,
  SAVINGS_TARGET_RATE,
} from '../utils/constants.js';
import { formatMonthLabel, formatPercent } from '../utils/formatters.js';

const ICON_MAP = {
  dashboard: LayoutDashboard,
  transactions: ListOrdered,
  income: ArrowUpRight,
  expenses: ArrowDownRight,
  reports: BarChart3,
  settings: Settings,
};

function getHealthMeta(summary) {
  if (summary.totalIncome <= 0 && summary.totalExpenses <= 0) {
    return {
      status: 'neutral',
      badge: 'No Data',
      barWidth: 0,
      caption: 'Add income and expenses to track savings health.',
    };
  }
  if (summary.totalIncome <= 0 && summary.totalExpenses > 0) {
    return {
      status: 'caution',
      badge: 'No Income',
      barWidth: 6,
      caption: 'Expenses logged with no income recorded this month.',
    };
  }
  if (summary.savingsRate >= SAVINGS_TARGET_RATE) {
    return {
      status: 'healthy',
      badge: 'On Track',
      barWidth: Math.min(100, summary.savingsRate * 2),
      caption: `Above your ${SAVINGS_TARGET_RATE}% monthly savings target.`,
    };
  }
  if (summary.savingsRate >= 0) {
    return {
      status: 'steady',
      badge: 'Building',
      barWidth: Math.max(8, (summary.savingsRate / SAVINGS_TARGET_RATE) * 40),
      caption: `${(SAVINGS_TARGET_RATE - summary.savingsRate).toFixed(1)}% below your ${SAVINGS_TARGET_RATE}% target.`,
    };
  }
  return {
    status: 'caution',
    badge: 'Deficit',
    barWidth: 10,
    caption: 'Spending exceeded income in this selected month.',
  };
}

export default function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  summary,
  selectedMonth,
}) {
  const health = getHealthMeta(summary);

  const badges = {
    transactions: summary.transactionCount,
    income: summary.incomeCount,
    expenses: summary.expenseCount,
  };

  return (
    <>
      {isOpen && (
        <div
          className="drawer-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <button
            type="button"
            className="brand-mark"
            onClick={() => {
              onNavigate('dashboard');
              onClose();
            }}
          >
            <span className="brand-icon-wrap" aria-hidden="true">
              <TrendingUp size={20} strokeWidth={2.5} />
            </span>
            <span className="brand-text">
              <span className="brand-name">{APP_NAME}</span>
              <span className="brand-tagline">{APP_TAGLINE}</span>
            </span>
          </button>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">Workspace</div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.id] || LayoutDashboard;
            const isActive = activePage === item.id;
            const count = badges[item.id];

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
              >
                <Icon size={18} strokeWidth={isActive ? 2.3 : 1.9} />
                <span className="nav-item-label">{item.label}</span>
                {typeof count === 'number' && count > 0 && (
                  <span className="nav-badge num">{count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-health-card">
          <div className="health-header">
            <span className="health-title">Savings Health</span>
            <span className={`health-pill ${health.status}`}>{health.badge}</span>
          </div>
          <div className="health-metric-row">
            <span className="health-rate num">
              {summary.totalIncome > 0 ? formatPercent(summary.savingsRate) : '0.0%'}
            </span>
            <span className="health-target num">Target {SAVINGS_TARGET_RATE}%</span>
          </div>
          <div className="health-bar-track" aria-hidden="true">
            <div
              className={`health-bar-fill ${health.status}`}
              style={{ width: `${Math.max(0, Math.min(100, health.barWidth))}%` }}
            />
          </div>
          <p className="health-caption">
            {health.caption} ({formatMonthLabel(selectedMonth, 'short')})
          </p>
        </div>
      </aside>
    </>
  );
}
