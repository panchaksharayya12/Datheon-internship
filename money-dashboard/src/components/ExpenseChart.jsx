import { useMemo } from 'react';
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { PieChart, Plus } from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants.js';
import { formatCurrency, formatMonthLabel, formatPercent } from '../utils/formatters.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function ExpenseChart({
  categoryDistribution,
  totalExpenses,
  selectedMonth,
  currency,
  onAddExpense,
}) {
  const hasExpenses =
    Array.isArray(categoryDistribution) &&
    categoryDistribution.length > 0 &&
    totalExpenses > 0;

  const chartData = useMemo(() => {
    const labels = categoryDistribution.map((item) => item.category);
    const values = categoryDistribution.map((item) => item.amount);
    const colors = categoryDistribution.map(
      (item) => CATEGORY_COLORS[item.category] || '#64748B'
    );

    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          borderColor: '#FFFFFF',
          borderWidth: 3,
          hoverOffset: 7,
          hoverBorderWidth: 3,
        },
      ],
    };
  }, [categoryDistribution]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F172A',
          titleColor: '#F8FAFC',
          bodyColor: '#E2E8F0',
          padding: 12,
          cornerRadius: 10,
          displayColors: true,
          boxPadding: 6,
          callbacks: {
            label: (ctx) => {
              const item = categoryDistribution[ctx.dataIndex];
              if (!item) return '';
              return ` ${formatCurrency(item.amount, currency)} (${formatPercent(item.percentage)})`;
            },
          },
        },
      },
    }),
    [categoryDistribution, currency]
  );

  return (
    <section className="card chart-card" aria-label="Expense breakdown by category">
      <div className="card-header">
        <div>
          <h2 className="card-title">Expense Distribution</h2>
          <p className="card-subtitle">Spending share across categories</p>
        </div>
        <span className="period-pill">{formatMonthLabel(selectedMonth, 'short')}</span>
      </div>

      {!hasExpenses ? (
        <div className="empty-state" style={{ flex: 1 }}>
          <div className="empty-state-icon" aria-hidden="true">
            <PieChart size={22} />
          </div>
          <h3 className="empty-state-title">No expenses this month</h3>
          <p className="empty-state-text">
            Add an expense in {formatMonthLabel(selectedMonth, 'long')} to visualize your category breakdown.
          </p>
          {onAddExpense && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onAddExpense}>
              <Plus size={14} />
              Log Expense
            </button>
          )}
        </div>
      ) : (
        <div className="doughnut-layout">
          <div className="doughnut-canvas-box">
            <Doughnut data={chartData} options={chartOptions} />
            <div className="doughnut-center">
              <span className="doughnut-center-label">Total Spent</span>
              <span className="doughnut-center-value num">
                {formatCurrency(totalExpenses, currency, {
                  compact: totalExpenses >= 100000,
                })}
              </span>
              <span className="doughnut-center-sub num">
                {categoryDistribution.length}{' '}
                {categoryDistribution.length === 1 ? 'category' : 'categories'}
              </span>
            </div>
          </div>

          <div className="category-legend-list">
            {categoryDistribution.map((item) => {
              const color = CATEGORY_COLORS[item.category] || '#64748B';
              return (
                <div key={item.category} className="category-legend-row">
                  <div className="category-legend-meta">
                    <span className="category-legend-name">
                      <span
                        className="category-color-dot"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <span>{item.category}</span>
                    </span>
                    <span className="category-legend-values num">
                      <strong>{formatCurrency(item.amount, currency)}</strong>
                      <span className="category-legend-pct">
                        {formatPercent(item.percentage)}
                      </span>
                    </span>
                  </div>
                  <div className="category-progress-track" aria-hidden="true">
                    <div
                      className="category-progress-fill"
                      style={{
                        width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
