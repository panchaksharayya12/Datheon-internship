import { useMemo } from 'react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { BarChart3 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function IncomeExpenseChart({
  monthlyComparison,
  selectedMonth,
  currency,
  onSelectMonth,
}) {
  const hasAnyData = useMemo(
    () =>
      Array.isArray(monthlyComparison) &&
      monthlyComparison.some((m) => m.income > 0 || m.expenses > 0),
    [monthlyComparison]
  );

  const chartData = useMemo(() => {
    const labels = monthlyComparison.map((m) => m.label);
    return {
      labels,
      datasets: [
        {
          label: 'Income',
          data: monthlyComparison.map((m) => m.income),
          backgroundColor: monthlyComparison.map((m) =>
            m.month === selectedMonth ? '#059669' : 'rgba(16, 185, 129, 0.72)'
          ),
          hoverBackgroundColor: '#059669',
          borderRadius: { topLeft: 7, topRight: 7, bottomLeft: 0, bottomRight: 0 },
          borderSkipped: 'bottom',
          maxBarThickness: 30,
          categoryPercentage: 0.7,
          barPercentage: 0.85,
        },
        {
          label: 'Expenses',
          data: monthlyComparison.map((m) => m.expenses),
          backgroundColor: monthlyComparison.map((m) =>
            m.month === selectedMonth ? '#E11D48' : 'rgba(244, 63, 94, 0.72)'
          ),
          hoverBackgroundColor: '#E11D48',
          borderRadius: { topLeft: 7, topRight: 7, bottomLeft: 0, bottomRight: 0 },
          borderSkipped: 'bottom',
          maxBarThickness: 30,
          categoryPercentage: 0.7,
          barPercentage: 0.85,
        },
      ],
    };
  }, [monthlyComparison, selectedMonth]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      onClick: (_event, elements) => {
        if (onSelectMonth && elements.length > 0) {
          const target = monthlyComparison[elements[0].index];
          if (target?.month) {
            onSelectMonth(target.month);
          }
        }
      },
      onHover: (event, elements) => {
        if (event?.native?.target) {
          event.native.target.style.cursor =
            onSelectMonth && elements.length > 0 ? 'pointer' : 'default';
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F172A',
          titleColor: '#F8FAFC',
          bodyColor: '#E2E8F0',
          footerColor: '#93C5FD',
          padding: 12,
          cornerRadius: 10,
          boxPadding: 6,
          callbacks: {
            label: (ctx) =>
              ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y, currency)}`,
            footer: (items) => {
              if (!items.length) return '';
              const monthItem = monthlyComparison[items[0].dataIndex];
              if (!monthItem) return '';
              const sign = monthItem.balance > 0 ? '+' : '';
              return `Net Cash Flow: ${sign}${formatCurrency(monthItem.balance, currency)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: (ctx) => {
              const item = monthlyComparison[ctx.index];
              return item?.month === selectedMonth ? '#0F172A' : '#64748B';
            },
            font: (ctx) => {
              const item = monthlyComparison[ctx.index];
              return {
                family: 'Plus Jakarta Sans, Inter, sans-serif',
                size: 12,
                weight: item?.month === selectedMonth ? '700' : '500',
              };
            },
          },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: {
            color: '#EEF2F6',
            drawTicks: false,
          },
          ticks: {
            color: '#64748B',
            padding: 8,
            font: {
              family: 'Plus Jakarta Sans, Inter, sans-serif',
              size: 11,
            },
            callback: (value) =>
              formatCurrency(Number(value), currency, {
                compact: Math.abs(Number(value)) >= 1000,
                maximumFractionDigits: Math.abs(Number(value)) >= 1000 ? 1 : 0,
                minimumFractionDigits: 0,
              }),
          },
        },
      },
    }),
    [monthlyComparison, selectedMonth, currency, onSelectMonth]
  );

  return (
    <section className="card chart-card" aria-label="Income versus expenses comparison">
      <div className="card-header">
        <div>
          <h2 className="card-title">Income vs Expenses</h2>
          <p className="card-subtitle">6-month rolling cash flow comparison</p>
        </div>
        <div className="chart-legend-inline">
          <span className="legend-dot-item">
            <span className="legend-swatch" style={{ backgroundColor: '#10B981' }} />
            Income
          </span>
          <span className="legend-dot-item">
            <span className="legend-swatch" style={{ backgroundColor: '#F43F5E' }} />
            Expenses
          </span>
        </div>
      </div>

      {!hasAnyData ? (
        <div className="empty-state" style={{ flex: 1 }}>
          <div className="empty-state-icon" aria-hidden="true">
            <BarChart3 size={22} />
          </div>
          <h3 className="empty-state-title">No cash flow history yet</h3>
          <p className="empty-state-text">
            Add income or expense entries across any month in this 6-month window to compare trends.
          </p>
        </div>
      ) : (
        <>
          <div className="bar-chart-wrap">
            <Bar data={chartData} options={chartOptions} />
          </div>
          <div className="chart-hint">
            <span>Click any month bar to focus that month across the dashboard.</span>
            <span>Highlighted bars indicate active selection.</span>
          </div>
        </>
      )}
    </section>
  );
}
