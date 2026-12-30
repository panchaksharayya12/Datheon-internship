import { Filter, RotateCcw, Search } from 'lucide-react';
import {
  ALL_CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../utils/constants.js';

export default function FilterPanel({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeChange,
  lockedType = null,
  categoryFilter,
  onCategoryChange,
  sortBy,
  onSortChange,
  onClearFilters,
  resultCount,
  totalCount,
}) {
  const effectiveType = lockedType || typeFilter;
  const categories =
    effectiveType === 'income'
      ? INCOME_CATEGORIES
      : effectiveType === 'expense'
        ? EXPENSE_CATEGORIES
        : ALL_CATEGORIES;

  const activeFilterCount = [
    searchQuery.trim().length > 0,
    !lockedType && typeFilter !== 'all',
    categoryFilter !== 'all',
    sortBy !== 'newest',
  ].filter(Boolean).length;

  return (
    <div className="filter-panel" aria-label="Transaction filters">
      <div className="filter-controls-row">
        <div className="filter-search-wrap">
          <Search size={15} className="filter-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="filter-input"
            placeholder="Filter by title or note..."
            aria-label="Filter transactions by title or description"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          aria-label="Filter by transaction type"
          value={effectiveType}
          disabled={Boolean(lockedType)}
          onChange={(e) => {
            onTypeChange(e.target.value);
            onCategoryChange('all');
          }}
        >
          <option value="all">All Types</option>
          <option value="income">Income Only</option>
          <option value="expense">Expenses Only</option>
        </select>

        <select
          className="filter-select"
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          aria-label="Sort transactions"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="highest">Sort: Highest Amount</option>
          <option value="lowest">Sort: Lowest Amount</option>
        </select>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onClearFilters}
          disabled={activeFilterCount === 0}
        >
          <RotateCcw size={14} />
          <span>Clear Filters</span>
        </button>
      </div>

      <div className="filter-meta-row">
        <span className="num">
          Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong>{' '}
          transaction{totalCount === 1 ? '' : 's'}
        </span>
        {activeFilterCount > 0 && (
          <span className="filter-active-badge">
            <Filter size={12} aria-hidden="true" />
            {activeFilterCount} active filter{activeFilterCount === 1 ? '' : 's'}
          </span>
        )}
      </div>
    </div>
  );
}
