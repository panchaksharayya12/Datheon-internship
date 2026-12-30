import {
  ArrowDownRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  Car,
  Film,
  GraduationCap,
  HeartPulse,
  Inbox,
  Pencil,
  Plus,
  Receipt,
  ShoppingBag,
  Tag,
  Trash2,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react';
import { CATEGORY_BG_COLORS, CATEGORY_COLORS } from '../utils/constants.js';
import { formatDate, formatSignedCurrency } from '../utils/formatters.js';

const CATEGORY_ICONS = {
  Food: Utensils,
  Shopping: ShoppingBag,
  Transport: Car,
  Bills: Receipt,
  Entertainment: Film,
  Healthcare: HeartPulse,
  Education: GraduationCap,
  Salary: Wallet,
  Freelance: Briefcase,
  Business: Building2,
  Investments: TrendingUp,
  Other: Tag,
};

export default function TransactionList({
  transactions,
  currency,
  onEdit,
  onDelete,
  hasActiveFilters = false,
  onClearFilters,
  onAddTransaction,
  emptyTitle = 'No transactions recorded',
  emptyText = 'Add your first income or expense for this period to see your cash flow come alive.',
}) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon" aria-hidden="true">
          <Inbox size={22} />
        </div>
        <h3 className="empty-state-title">
          {hasActiveFilters ? 'No matching transactions' : emptyTitle}
        </h3>
        <p className="empty-state-text">
          {hasActiveFilters
            ? 'Try adjusting your search keywords, category, type, or sort filters.'
            : emptyText}
        </p>
        {hasActiveFilters && onClearFilters ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearFilters}>
            Clear Filters
          </button>
        ) : (
          onAddTransaction && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onAddTransaction}>
              <Plus size={15} />
              Add Transaction
            </button>
          )
        )}
      </div>
    );
  }

  return (
    <div className="tx-list" role="region" aria-label="Transaction history">
      <div className="tx-list-header" aria-hidden="true">
        <span>Transaction</span>
        <span>Category</span>
        <span>Date</span>
        <span>Type</span>
        <span className="tx-header-right">Amount</span>
        <span className="tx-header-right">Actions</span>
      </div>

      {transactions.map((tx) => {
        const Icon = CATEGORY_ICONS[tx.category] || Tag;
        const accentColor = CATEGORY_COLORS[tx.category] || '#64748B';
        const tintBg = CATEGORY_BG_COLORS[tx.category] || '#F1F5F9';

        return (
          <div key={tx.id} className="tx-row">
            <div className="tx-main-cell">
              <span
                className="tx-icon-box"
                style={{ backgroundColor: tintBg, color: accentColor }}
                aria-hidden="true"
              >
                <Icon size={18} strokeWidth={2.1} />
              </span>
              <div className="tx-title-wrap">
                <span className="tx-title" title={tx.title || 'Untitled'}>
                  {tx.title || 'Untitled transaction'}
                </span>
                {tx.description && (
                  <span className="tx-desc" title={tx.description}>
                    {tx.description}
                  </span>
                )}
              </div>
            </div>

            <div className="tx-meta-inline">
              <span
                className="category-pill"
                style={{ backgroundColor: tintBg, color: accentColor }}
              >
                <span
                  className="category-color-dot"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
                {tx.category}
              </span>

              <span className="tx-date num">{formatDate(tx.date)}</span>

              <span className={`type-badge ${tx.type}`}>
                {tx.type === 'income' ? (
                  <ArrowUpRight size={12} strokeWidth={2.6} aria-hidden="true" />
                ) : (
                  <ArrowDownRight size={12} strokeWidth={2.6} aria-hidden="true" />
                )}
                {tx.type}
              </span>
            </div>

            <span className={`tx-amount num ${tx.type}`}>
              {formatSignedCurrency(tx.amount, tx.type, currency)}
            </span>

            <div className="tx-actions">
              <button
                type="button"
                className="icon-action-btn"
                onClick={() => onEdit(tx)}
                aria-label={`Edit ${tx.title || 'transaction'}`}
                title="Edit transaction"
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                className="icon-action-btn delete"
                onClick={() => onDelete(tx)}
                aria-label={`Delete ${tx.title || 'transaction'}`}
                title="Delete transaction"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
