import { useMemo } from 'react';
import {
  Calculator,
  Coins,
  Database,
  Download,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { CURRENCIES } from '../utils/constants.js';
import { formatCurrency } from '../utils/formatters.js';

export default function SettingsPage({
  currency,
  onCurrencyChange,
  transactions,
  storageBytes,
  onExportJson,
  onRequestLoadSample,
  onRequestClearAll,
}) {
  const diagnostics = useMemo(() => {
    const months = new Set(
      transactions
        .map((tx) => (typeof tx.date === 'string' ? tx.date.slice(0, 7) : ''))
        .filter(Boolean)
    );
    return {
      recordCount: transactions.length,
      monthCount: months.size,
      sizeKb: (storageBytes / 1024).toFixed(2),
    };
  }, [transactions, storageBytes]);

  return (
    <div className="page-stack">
      <div className="settings-grid">
        <section className="card" aria-label="Currency display preferences">
          <div className="card-header">
            <div>
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Coins size={18} style={{ color: 'var(--brand-color)' }} />
                <span>Display Currency</span>
              </h2>
              <p className="card-subtitle">
                Changes display symbol formatting across all cards, charts, and tables.
              </p>
            </div>
          </div>

          <div className="currency-grid">
            {Object.values(CURRENCIES).map((item) => {
              const isActive = currency === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  className={`currency-option ${isActive ? 'active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => onCurrencyChange(item.code)}
                >
                  <span className="currency-symbol-badge">{item.symbol}</span>
                  <span>
                    <div className="currency-label-main">{item.code}</div>
                    <div className="currency-label-sub">{item.label}</div>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="preview-strip">
            <span style={{ color: 'var(--text-secondary)' }}>Live Format Preview</span>
            <strong className="num" style={{ fontSize: '1rem' }}>
              {formatCurrency(12450.75, currency)}
            </strong>
          </div>
        </section>

        <section className="card" aria-label="Data management">
          <div className="card-header">
            <div>
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Database size={18} style={{ color: 'var(--brand-color)' }} />
                <span>Data Management</span>
              </h2>
              <p className="card-subtitle">
                Export backups, reload sample transactions, or reset your local ledger.
              </p>
            </div>
          </div>

          <div className="settings-action-list">
            <div className="settings-action-item">
              <div>
                <div className="settings-action-title">Export Ledger as JSON</div>
                <div className="settings-action-desc">
                  Download all {transactions.length} saved transactions as a portable backup file.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onExportJson}
                disabled={transactions.length === 0}
              >
                <Download size={14} />
                <span>Export JSON</span>
              </button>
            </div>

            <div className="settings-action-item">
              <div>
                <div className="settings-action-title">Load Sample Dataset</div>
                <div className="settings-action-desc">
                  Replace current entries with 6 months of realistic demo income and expenses.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onRequestLoadSample}
              >
                <RefreshCw size={14} />
                <span>Load Sample</span>
              </button>
            </div>

            <div className="settings-action-item">
              <div>
                <div className="settings-action-title">Clear All Transactions</div>
                <div className="settings-action-desc">
                  Permanently remove every record from browser localStorage (persists empty state).
                </div>
              </div>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={onRequestClearAll}
                disabled={transactions.length === 0}
              >
                <Trash2 size={14} />
                <span>Clear All</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className="settings-grid">
        <section className="card" aria-label="Storage diagnostics">
          <div className="card-header">
            <div>
              <h2 className="card-title">Browser Storage Diagnostics</h2>
              <p className="card-subtitle">
                All data stays privately on your device inside localStorage.
              </p>
            </div>
          </div>

          <div className="diag-grid">
            <div className="diag-stat">
              <div className="diag-label">Saved Records</div>
              <div className="diag-value num">{diagnostics.recordCount}</div>
            </div>
            <div className="diag-stat">
              <div className="diag-label">Months Covered</div>
              <div className="diag-value num">{diagnostics.monthCount}</div>
            </div>
            <div className="diag-stat">
              <div className="diag-label">Storage Used</div>
              <div className="diag-value num">{diagnostics.sizeKb} KB</div>
            </div>
          </div>
        </section>

        <section className="card" aria-label="Financial calculation methodology">
          <div className="card-header">
            <div>
              <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calculator size={18} style={{ color: 'var(--brand-color)' }} />
                <span>Calculation Methodology</span>
              </h2>
              <p className="card-subtitle">
                How FinFlow computes balances, percentages, and monthly trends.
              </p>
            </div>
          </div>

          <ul className="methodology-list">
            <li>
              <strong>Integer cents arithmetic:</strong> Monetary amounts are converted via{' '}
              <code>Math.round(amount * 100)</code> before summing to eliminate IEEE-754 drift.
            </li>
            <li>
              <strong>Strict month scoping:</strong> Summary cards and expense category charts include
              only valid transactions matching the selected <code>YYYY-MM</code>.
            </li>
            <li>
              <strong>Signed savings rate:</strong> Computed as{' '}
              <code>((income − expenses) / income) × 100</code> rounded to 1 decimal place (returns{' '}
              <code>0.0%</code> when income is zero).
            </li>
            <li>
              <strong>Exact category shares:</strong> Distribution percentages use largest-remainder
              rounding so non-empty breakdowns sum cleanly to <code>100.0%</code>.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
