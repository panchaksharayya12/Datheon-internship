import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { getCurrentYearMonth, shiftMonth } from '../utils/formatters.js';

export default function MonthSelector({ selectedMonth, onChange }) {
  const currentMonth = getCurrentYearMonth();
  const isCurrent = selectedMonth === currentMonth;

  return (
    <div className="month-selector-wrap">
      <div className="month-selector" role="group" aria-label="Select month">
        <button
          type="button"
          className="month-nav-btn"
          onClick={() => onChange(shiftMonth(selectedMonth, -1))}
          aria-label="Previous month"
          title="Previous month"
        >
          <ChevronLeft size={16} />
        </button>

        <label className="month-input-shell">
          <Calendar size={15} className="month-input-icon" aria-hidden="true" />
          <span className="sr-only">Choose month and year</span>
          <input
            type="month"
            className="month-input"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) {
                onChange(e.target.value);
              }
            }}
          />
        </label>

        <button
          type="button"
          className="month-nav-btn"
          onClick={() => onChange(shiftMonth(selectedMonth, 1))}
          aria-label="Next month"
          title="Next month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {!isCurrent && (
        <button
          type="button"
          className="month-jump-chip"
          onClick={() => onChange(currentMonth)}
        >
          Current Month
        </button>
      )}
    </div>
  );
}
