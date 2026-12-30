import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  Hash,
  Layers,
  Wallet,
} from 'lucide-react';
import SummaryCard from '../components/SummaryCard.jsx';
import FilterPanel from '../components/FilterPanel.jsx';
import TransactionList from '../components/TransactionList.jsx';
import { fromCents, toCents } from '../utils/calculations.js';
import { formatCurrency, formatMonthLabel } from '../utils/formatters.js';

export default function TransactionsPage({
  mode = 'all', // 'all' | 'income' | 'expenses'
  summary,
  allTransactions,
  selectedMonth,
  currency,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeChange,
  categoryFilter,
  onCategoryChange,
  sortBy,
  onSortChange,
  onClearFilters,
  onEditTransaction,
  onDeleteTransaction,
  onOpenAddModal,
}) {
  const [scope, setScope] = useState('month'); // 'month' | 'all'
  const lockedType =
    mode === 'income' ? 'income' : mode === 'expenses' ? 'expense' : null;

  const baseList = useMemo(() => {
    const source = scope === 'all' ? allTransactions : summary.filteredTransactions;
    if (!lockedType) return source;
    return source.filter((tx) => tx.type === lockedType);
  }, [scope, allTransactions, summary.filteredTransactions, lockedType]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const effectiveType = lockedType || typeFilter;

    const filtered = baseList.filter((tx) => {
      if (effectiveType !== 'all' && tx.type !== effectiveType) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (q) {
        const haystack = `${tx.title} ${tx.description} ${tx.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === 'oldest') {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return String(a.id).localeCompare(String(b.id));
      }
      if (sortBy === 'highest') {
        if (b.amount !== a.amount) return b.amount - a.amount;
        return b.date.localeCompare(a.date);
      }
      if (sortBy === 'lowest') {
        if (a.amount !== b.amount) return a.amount - b.amount;
        return b.date.localeCompare(a.date);
      }
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id));
    });
    return sorted;
  }, [baseList, lockedType, typeFilter, categoryFilter, searchQuery, sortBy]);

  const metrics = useMemo(() => {
    let incomeCents = 0;
    let expenseCents = 0;
    let maxCents = 0;
    let maxCategory = '—';
    const catTotals = new Map();

    for (let i = 0; i < baseList.length; i += 1) {
      const tx = baseList[i];
      const cents = toCents(tx.amount) || 0;
      if (tx.type === 'income') incomeCents += cents;
      else expenseCents += cents;

      const nextCat = (catTotals.get(tx.category) || 0) + cents;
      catTotals.set(tx.category, nextCat);
      if (nextCat > maxCents) {
        maxCents = nextCat;
        maxCategory = tx.category;
      }
    }

    const totalCents =
      lockedType === 'income'
        ? incomeCents
        : lockedType === 'expense'
          ? expenseCents
          : incomeCents - expenseCents;
    const avgBaseCents =
      lockedType === 'income'
        ? incomeCents
        : lockedType === 'expense'
          ? expenseCents
          : incomeCents + expenseCents;

    return {
      count: baseList.length,
      total: fromCents(totalCents),
      average: baseList.length > 0 ? fromCents(Math.round(avgBaseCents / baseList.length)) : 0,
      topCategory: maxCategory,
      topCategoryAmount: fromCents(maxCents),
    };
  }, [baseList, lockedType]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    (!lockedType && typeFilter !== 'all') ||
    categoryFilter !== 'all' ||
    sortBy !== 'newest';

  const scopeLabel =
    scope === 'all' ? 'All recorded months' : formatMonthLabel(selectedMonth, 'long');

  const sectionHeading =
    mode === 'income'
      ? 'Income Ledger'
      : mode === 'expenses'
        ? 'Expense Ledger'
        : 'All Transactions';

  const defaultAddType = mode === 'income' ? 'income' : 'expense';

  return (
    <div className="page-stack">
      <section className="summary-grid-3" aria-label="Ledger summary">
        <SummaryCard
          label={
            mode === 'income'
              ? 'Total Income'
              : mode === 'expenses'
                ? 'Total Expenses'
                : 'Net Cash Flow'
          }
          value={formatCurrency(metrics.total, currency)}
          subtitle={scopeLabel}
          icon={
            mode === 'income'
              ? ArrowUpRight
              : mode === 'expenses'
                ? ArrowDownRight
                : Wallet
          }
          tone={
            mode === 'income'
              ? 'income'
              : mode === 'expenses'
                ? 'expense'
                : metrics.total < 0
                  ? 'expense'
                  : 'balance'
          }
          valueClassName={
            mode === 'income'
              ? 'positive'
              : mode === 'expenses'
                ? 'negative'
                : metrics.total < 0
                  ? 'negative'
                  : 'brand'
          }
        />

        <SummaryCard
          label="Entry Count"
          value={String(metrics.count)}
          subtitle={
            mode === 'income'
              ? 'Income transactions'
              : mode === 'expenses'
                ? 'Expense transactions'
                : 'Combined records'
          }
          icon={Hash}
          tone="savings"
        />

        <SummaryCard
          label={lockedType ? 'Top Category' : 'Average Entry'}
          value={
            lockedType
              ? metrics.topCategory
              : formatCurrency(metrics.average, currency)
          }
          subtitle={
            lockedType
              ? metrics.count > 0
                ? `${formatCurrency(metrics.topCategoryAmount, currency)} total`
                : 'No entries yet'
              : 'Mean transaction size'
          }
          icon={lockedType ? Layers : Calculator}
          tone={mode === 'income' ? 'income' : mode === 'expenses' ? 'expense' : 'balance'}
        />
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">{sectionHeading}</h2>
            <p className="card-subtitle">
              Viewing {scope === 'all' ? 'complete history' : scopeLabel}
            </p>
          </div>

          <div className="scope-toggle" role="group" aria-label="Ledger time scope">
            <button
              type="button"
              className={`scope-toggle-btn ${scope === 'month' ? 'active' : ''}`}
              aria-pressed={scope === 'month'}
              onClick={() => setScope('month')}
            >
              {formatMonthLabel(selectedMonth, 'short')}
            </button>
            <button
              type="button"
              className={`scope-toggle-btn ${scope === 'all' ? 'active' : ''}`}
              aria-pressed={scope === 'all'}
              onClick={() => setScope('all')}
            >
              All Months
            </button>
          </div>
        </div>

        <FilterPanel
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          typeFilter={typeFilter}
          onTypeChange={onTypeChange}
          lockedType={lockedType}
          categoryFilter={categoryFilter}
          onCategoryChange={onCategoryChange}
          sortBy={sortBy}
          onSortChange={onSortChange}
          onClearFilters={onClearFilters}
          resultCount={filteredList.length}
          totalCount={baseList.length}
        />

        <TransactionList
          transactions={filteredList}
          currency={currency}
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={onClearFilters}
          onAddTransaction={() => onOpenAddModal(defaultAddType)}
          emptyTitle={`No ${mode === 'all' ? 'transactions' : mode} found`}
          emptyText={
            scope === 'all'
              ? 'Add a record to start building your personal ledger.'
              : `No ${mode === 'all' ? 'transactions' : mode} logged in ${scopeLabel}. Switch to All Months or add a new entry.`
          }
        />
      </section>
    </div>
  );
}
