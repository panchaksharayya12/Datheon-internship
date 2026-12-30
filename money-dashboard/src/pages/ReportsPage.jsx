import { useMemo } from 'react';
import { Award, CalendarDays, Flame, Sparkles, TrendingUp } from 'lucide-react';
import SummaryCard from '../components/SummaryCard.jsx';
import IncomeExpenseChart from '../components/IncomeExpenseChart.jsx';
import ExpenseChart from '../components/ExpenseChart.jsx';
import { CATEGORY_COLORS } from '../utils/constants.js';
import { fromCents } from '../utils/calculations.js';
import {
  formatCurrency,
  formatMonthLabel,
  formatPercent,
  getDaysInMonth,
} from '../utils/formatters.js';

export default function ReportsPage({
  summary,
  selectedMonth,
  currency,
  onSelectMonth,
  onOpenAddModal,
}) {
  const analytics = useMemo(() => {
    const windowMonths = summary.monthlyComparison || [];
    let incomeCents6M = 0;
    let expenseCents6M = 0;
    let balanceCents6M = 0;
    let bestMonth = null;
    let activeMonths = 0;

    for (let i = 0; i < windowMonths.length; i += 1) {
      const m = windowMonths[i];
      incomeCents6M += m.incomeCents;
      expenseCents6M += m.expensesCents;
      balanceCents6M += m.balanceCents;
      if (m.transactionCount > 0) {
        activeMonths += 1;
        if (!bestMonth || m.balanceCents > bestMonth.balanceCents) {
          bestMonth = m;
        }
      }
    }

    const days = getDaysInMonth(selectedMonth);
    const avgDailySpend =
      summary.totalExpenses > 0
        ? fromCents(Math.round((summary.totalExpenses * 100) / days))
        : 0;

    const topCategory = summary.categoryDistribution[0] || null;
    const net6M = fromCents(balanceCents6M);
    const income6M = fromCents(incomeCents6M);
    const expenses6M = fromCents(expenseCents6M);
    const savingsRate6M =
      incomeCents6M > 0
        ? Math.round(((balanceCents6M / incomeCents6M) * 100) * 10) / 10
        : 0;

    const insights = [];
    if (topCategory) {
      insights.push({
        kicker: 'Top Spending Driver',
        heading: `${topCategory.category} accounts for ${formatPercent(topCategory.percentage)}`,
        copy: `You spent ${formatCurrency(topCategory.amount, currency)} across ${topCategory.count} transaction${topCategory.count === 1 ? '' : 's'} in ${formatMonthLabel(selectedMonth, 'long')}.`,
      });
    } else {
      insights.push({
        kicker: 'Top Spending Driver',
        heading: 'No expense records in this month',
        copy: 'Add expenses for the selected month to identify your largest spending category.',
      });
    }

    if (summary.totalIncome > 0) {
      const savedText =
        summary.balance >= 0
          ? `saved ${formatCurrency(summary.balance, currency)}`
          : `overspent by ${formatCurrency(Math.abs(summary.balance), currency)}`;
      insights.push({
        kicker: 'Monthly Cash Flow',
        heading:
          summary.savingsRate >= 20
            ? `Strong savings rate of ${formatPercent(summary.savingsRate)}`
            : summary.savingsRate >= 0
              ? `Positive savings rate of ${formatPercent(summary.savingsRate)}`
              : `Deficit rate of ${formatPercent(summary.savingsRate)}`,
        copy: `You ${savedText} on ${formatCurrency(summary.totalIncome, currency)} of total income in ${formatMonthLabel(selectedMonth, 'short')}.`,
      });
    } else {
      insights.push({
        kicker: 'Monthly Cash Flow',
        heading: 'Income not recorded yet',
        copy: 'Savings rate displays as 0.0% when no income is logged for the selected month.',
      });
    }

    if (bestMonth) {
      insights.push({
        kicker: '6-Month Benchmark',
        heading: `${bestMonth.label} led net balance`,
        copy: `Across ${activeMonths} active month${activeMonths === 1 ? '' : 's'}, cumulative net cash flow is ${formatCurrency(net6M, currency)} (${formatPercent(savingsRate6M)} average savings rate).`,
      });
    } else {
      insights.push({
        kicker: '6-Month Benchmark',
        heading: 'No rolling window data yet',
        copy: 'Once transactions exist in the 6-month window, your strongest month will appear here.',
      });
    }

    return {
      income6M,
      expenses6M,
      net6M,
      savingsRate6M,
      avgDailySpend,
      days,
      topCategory,
      bestMonth,
      insights,
    };
  }, [summary, selectedMonth, currency]);

  return (
    <div className="page-stack">
      <section className="summary-grid" aria-label="Report highlights">
        <SummaryCard
          label="6-Month Net Flow"
          value={formatCurrency(analytics.net6M, currency)}
          subtitle={`${formatCurrency(analytics.income6M, currency, { compact: true })} in · ${formatCurrency(analytics.expenses6M, currency, { compact: true })} out`}
          icon={TrendingUp}
          tone={analytics.net6M < 0 ? 'expense' : 'balance'}
          valueClassName={
            analytics.net6M < 0 ? 'negative' : analytics.net6M > 0 ? 'brand' : ''
          }
        />

        <SummaryCard
          label="Top Expense Category"
          value={analytics.topCategory ? analytics.topCategory.category : '—'}
          subtitle={
            analytics.topCategory
              ? `${formatCurrency(analytics.topCategory.amount, currency)} (${formatPercent(analytics.topCategory.percentage)})`
              : `No expenses in ${formatMonthLabel(selectedMonth, 'short')}`
          }
          icon={Flame}
          tone="expense"
        />

        <SummaryCard
          label="Avg Daily Spend"
          value={formatCurrency(analytics.avgDailySpend, currency)}
          subtitle={`Averaged over ${analytics.days} days`}
          icon={CalendarDays}
          tone="savings"
        />

        <SummaryCard
          label="Best Month (6M)"
          value={analytics.bestMonth ? analytics.bestMonth.label : '—'}
          subtitle={
            analytics.bestMonth
              ? `${formatCurrency(analytics.bestMonth.balance, currency)} net`
              : 'No data in window'
          }
          icon={Award}
          tone="income"
          valueClassName={analytics.bestMonth?.balance > 0 ? 'positive' : ''}
        />
      </section>

      <IncomeExpenseChart
        monthlyComparison={summary.monthlyComparison}
        selectedMonth={selectedMonth}
        currency={currency}
        onSelectMonth={onSelectMonth}
      />

      <section className="reports-grid">
        <ExpenseChart
          categoryDistribution={summary.categoryDistribution}
          totalExpenses={summary.totalExpenses}
          selectedMonth={selectedMonth}
          currency={currency}
          onAddExpense={() => onOpenAddModal('expense')}
        />

        <section className="card" aria-label="Category breakdown table">
          <div className="card-header">
            <div>
              <h2 className="card-title">Category Breakdown</h2>
              <p className="card-subtitle">
                Expense distribution details for {formatMonthLabel(selectedMonth, 'long')}
              </p>
            </div>
            <span className="period-pill num">
              {summary.categoryDistribution.length} categor
              {summary.categoryDistribution.length === 1 ? 'y' : 'ies'}
            </span>
          </div>

          {summary.categoryDistribution.length === 0 ? (
            <div className="empty-state">
              <h3 className="empty-state-title">No category data</h3>
              <p className="empty-state-text">
                Expense categories and transaction averages appear here once expenses are added.
              </p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th className="align-right">Entries</th>
                    <th>Share</th>
                    <th className="align-right">Average</th>
                    <th className="align-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.categoryDistribution.map((item) => {
                    const color = CATEGORY_COLORS[item.category] || '#64748B';
                    const avg = fromCents(Math.round(item.cents / item.count));
                    return (
                      <tr key={item.category}>
                        <td>
                          <span className="category-legend-name">
                            <span
                              className="category-color-dot"
                              style={{ backgroundColor: color }}
                            />
                            {item.category}
                          </span>
                        </td>
                        <td className="align-right num">{item.count}</td>
                        <td>
                          <div className="share-bar-cell">
                            <div className="category-progress-track">
                              <div
                                className="category-progress-fill"
                                style={{
                                  width: `${Math.max(2, item.percentage)}%`,
                                  backgroundColor: color,
                                }}
                              />
                            </div>
                            <span className="num" style={{ fontSize: '0.78rem', minWidth: 42 }}>
                              {formatPercent(item.percentage)}
                            </span>
                          </div>
                        </td>
                        <td className="align-right num">
                          {formatCurrency(avg, currency)}
                        </td>
                        <td className="align-right num">
                          <strong>{formatCurrency(item.amount, currency)}</strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>

      <section className="card" aria-label="6-month cash flow table">
        <div className="card-header">
          <div>
            <h2 className="card-title">Monthly Cash Flow Summary</h2>
            <p className="card-subtitle">
              Click any row to inspect that month across the entire dashboard
            </p>
          </div>
          <span className="period-pill">Rolling 6 Months</span>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th className="align-right">Transactions</th>
                <th className="align-right">Income</th>
                <th className="align-right">Expenses</th>
                <th className="align-right">Net Balance</th>
                <th className="align-right">Savings Rate</th>
              </tr>
            </thead>
            <tbody>
              {summary.monthlyComparison.map((row) => {
                const isActive = row.month === selectedMonth;
                return (
                  <tr
                    key={row.month}
                    className={`clickable-row ${isActive ? 'active-row' : ''}`}
                    onClick={() => onSelectMonth(row.month)}
                  >
                    <td>
                      <strong>{row.label}</strong>
                      {isActive && (
                        <span
                          className="filter-active-badge"
                          style={{ marginLeft: 8 }}
                        >
                          Selected
                        </span>
                      )}
                    </td>
                    <td className="align-right num">{row.transactionCount}</td>
                    <td className="align-right num" style={{ color: 'var(--income-text)' }}>
                      {formatCurrency(row.income, currency)}
                    </td>
                    <td className="align-right num" style={{ color: 'var(--expense-text)' }}>
                      {formatCurrency(row.expenses, currency)}
                    </td>
                    <td
                      className="align-right num"
                      style={{
                        fontWeight: 700,
                        color:
                          row.balance < 0
                            ? 'var(--expense-text)'
                            : row.balance > 0
                              ? 'var(--income-text)'
                              : 'var(--text-primary)',
                      }}
                    >
                      {formatCurrency(row.balance, currency)}
                    </td>
                    <td className="align-right num">
                      <span
                        className={`delta-badge ${
                          row.income <= 0
                            ? 'neutral'
                            : row.savingsRate >= 20
                              ? 'good'
                              : row.savingsRate < 0
                                ? 'bad'
                                : 'neutral'
                        }`}
                      >
                        {row.income > 0 ? formatPercent(row.savingsRate) : '0.0%'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-label="Spending insights">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} style={{ color: 'var(--brand-color)' }} />
              <span>Key Spending Insights</span>
            </h2>
            <p className="card-subtitle">
              Computed directly from your recorded transactions
            </p>
          </div>
        </div>

        <div className="insights-grid">
          {analytics.insights.map((item) => (
            <article key={item.kicker} className="insight-box">
              <span className="insight-kicker">{item.kicker}</span>
              <h3 className="insight-heading">{item.heading}</h3>
              <p className="insight-copy">{item.copy}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
