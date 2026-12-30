import { useMemo } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  PiggyBank,
  Wallet,
} from 'lucide-react';
import SummaryCard from '../components/SummaryCard.jsx';
import IncomeExpenseChart from '../components/IncomeExpenseChart.jsx';
import ExpenseChart from '../components/ExpenseChart.jsx';
import FilterPanel from '../components/FilterPanel.jsx';
import TransactionList from '../components/TransactionList.jsx';
import { calculateMonthDelta } from '../utils/calculations.js';
import {
  formatCurrency,
  formatMonthLabel,
  formatPercent,
} from '../utils/formatters.js';

function applyFilters(list, { searchQuery, typeFilter, categoryFilter, sortBy }) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = list.filter((tx) => {
    if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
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
    // newest default
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id));
  });
  return sorted;
}

function decorateDelta(rawDelta, invertSentiment = false) {
  if (!rawDelta) return null;
  let sentiment = 'neutral';
  if (rawDelta.direction === 'up') {
    sentiment = invertSentiment ? 'bad' : 'good';
  } else if (rawDelta.direction === 'down') {
    sentiment = invertSentiment ? 'good' : 'bad';
  }
  return { ...rawDelta, sentiment };
}

export default function DashboardPage({
  summary,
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
  onSelectMonth,
  onEditTransaction,
  onDeleteTransaction,
  onOpenAddModal,
  onNavigate,
}) {
  const hasPrevData = Boolean(
    summary.previousMonth && summary.previousMonth.transactionCount > 0
  );

  const incomeDelta = decorateDelta(
    calculateMonthDelta(
      summary.totalIncome,
      summary.previousMonth?.totalIncome ?? 0,
      hasPrevData
    ),
    false
  );

  const expenseDelta = decorateDelta(
    calculateMonthDelta(
      summary.totalExpenses,
      summary.previousMonth?.totalExpenses ?? 0,
      hasPrevData
    ),
    true
  );

  const balanceDelta = decorateDelta(
    calculateMonthDelta(
      summary.balance,
      summary.previousMonth?.balance ?? 0,
      hasPrevData
    ),
    false
  );

  const savingsRateDelta = useMemo(() => {
    if (!hasPrevData || !summary.previousMonth || summary.previousMonth.totalIncome <= 0) {
      return null;
    }
    const diff = Number(
      (summary.savingsRate - summary.previousMonth.savingsRate).toFixed(1)
    );
    const direction = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
    const sentiment = diff > 0 ? 'good' : diff < 0 ? 'bad' : 'neutral';
    const sign = diff > 0 ? '+' : '';
    return {
      direction,
      sentiment,
      label: `${sign}${diff.toFixed(1)} pp vs prev`,
    };
  }, [hasPrevData, summary.previousMonth, summary.savingsRate]);

  const filteredTransactions = useMemo(
    () =>
      applyFilters(summary.filteredTransactions, {
        searchQuery,
        typeFilter,
        categoryFilter,
        sortBy,
      }),
    [summary.filteredTransactions, searchQuery, typeFilter, categoryFilter, sortBy]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    sortBy !== 'newest';

  const visibleTransactions = hasActiveFilters
    ? filteredTransactions
    : filteredTransactions.slice(0, 8);

  const balanceToneClass =
    summary.balance < 0 ? 'negative' : summary.balance > 0 ? 'brand' : '';
  const savingsToneClass =
    summary.totalIncome <= 0
      ? ''
      : summary.savingsRate < 0
        ? 'negative'
        : summary.savingsRate >= 20
          ? 'positive'
          : '';

  return (
    <div className="page-stack">
      <section className="summary-grid" aria-label="Monthly financial summary">
        <SummaryCard
          label="Total Income"
          value={formatCurrency(summary.totalIncome, currency)}
          subtitle={`${summary.incomeCount} income entr${summary.incomeCount === 1 ? 'y' : 'ies'}`}
          icon={ArrowUpRight}
          tone="income"
          valueClassName={summary.totalIncome > 0 ? 'positive' : ''}
          delta={incomeDelta}
        />

        <SummaryCard
          label="Total Expenses"
          value={formatCurrency(summary.totalExpenses, currency)}
          subtitle={`${summary.expenseCount} expense entr${summary.expenseCount === 1 ? 'y' : 'ies'}`}
          icon={ArrowDownRight}
          tone="expense"
          valueClassName={summary.totalExpenses > 0 ? 'negative' : ''}
          delta={expenseDelta}
        />

        <SummaryCard
          label="Current Balance"
          value={formatCurrency(summary.balance, currency)}
          subtitle={
            summary.balance < 0
              ? 'Monthly deficit'
              : `Net for ${formatMonthLabel(selectedMonth, 'short')}`
          }
          icon={Wallet}
          tone={summary.balance < 0 ? 'expense' : 'balance'}
          valueClassName={balanceToneClass}
          delta={balanceDelta}
        />

        <SummaryCard
          label="Savings Rate"
          value={
            summary.totalIncome > 0 ? formatPercent(summary.savingsRate) : '0.0%'
          }
          subtitle={
            summary.totalIncome > 0
              ? 'Share of monthly income'
              : 'No income recorded yet'
          }
          icon={PiggyBank}
          tone="savings"
          valueClassName={savingsToneClass}
          delta={savingsRateDelta}
        />
      </section>

      <section className="charts-grid" aria-label="Financial charts">
        <IncomeExpenseChart
          monthlyComparison={summary.monthlyComparison}
          selectedMonth={selectedMonth}
          currency={currency}
          onSelectMonth={onSelectMonth}
        />

        <ExpenseChart
          categoryDistribution={summary.categoryDistribution}
          totalExpenses={summary.totalExpenses}
          selectedMonth={selectedMonth}
          currency={currency}
          onAddExpense={() => onOpenAddModal('expense')}
        />
      </section>

      <section className="card" aria-label="Recent transactions">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Transactions</h2>
            <p className="card-subtitle">
              Strictly scoped to {formatMonthLabel(selectedMonth, 'long')}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('transactions')}
          >
            <span>View All</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <FilterPanel
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          typeFilter={typeFilter}
          onTypeChange={onTypeChange}
          categoryFilter={categoryFilter}
          onCategoryChange={onCategoryChange}
          sortBy={sortBy}
          onSortChange={onSortChange}
          onClearFilters={onClearFilters}
          resultCount={filteredTransactions.length}
          totalCount={summary.filteredTransactions.length}
        />

        <TransactionList
          transactions={visibleTransactions}
          currency={currency}
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={onClearFilters}
          onAddTransaction={() => onOpenAddModal('expense')}
          emptyTitle={`No transactions in ${formatMonthLabel(selectedMonth, 'short')}`}
          emptyText="Record your first income or expense for this month, or switch months using the selector above."
        />

        {!hasActiveFilters && filteredTransactions.length > 8 && (
          <div className="section-footer-link">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('transactions')}
            >
              <span>View all {filteredTransactions.length} transactions</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
