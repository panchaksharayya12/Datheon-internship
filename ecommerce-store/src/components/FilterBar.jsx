import { Search, X, RotateCcw, ArrowUpDown } from 'lucide-react';
import {
  ALL_CATEGORY_KEY,
  getCategoryLabel,
  getCategoryDescription,
} from '../utils/categoryMap.js';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Highest Rated' },
];

export default function FilterBar({
  categories,
  activeCategory,
  searchQuery,
  sortBy,
  totalCount,
  filteredCount,
  loading,
  hasActiveFilters,
  onSelectCategory,
  onSearchChange,
  onSortChange,
  onResetFilters,
}) {
  const tabs = [ALL_CATEGORY_KEY, ...categories];

  return (
    <div className="catalog-controls">
      <div className="catalog-heading">
        <div>
          <p className="section-eyebrow">The Collection</p>
          <h2 className="section-title">{getCategoryLabel(activeCategory)}</h2>
          <p className="section-subtitle">{getCategoryDescription(activeCategory)}</p>
        </div>

        <div className="catalog-count" aria-live="polite">
          {loading ? (
            <span>Curating catalog…</span>
          ) : (
            <span>
              Showing <strong>{filteredCount}</strong> of <strong>{totalCount}</strong>{' '}
              {totalCount === 1 ? 'product' : 'products'}
            </span>
          )}
        </div>
      </div>

      <div className="filter-bar" role="region" aria-label="Catalog filters and sorting">
        <div className="category-pills" role="tablist" aria-label="Filter by category">
          {tabs.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`category-pill${isActive ? ' category-pill--active' : ''}`}
                onClick={() => onSelectCategory(cat, false)}
              >
                {getCategoryLabel(cat)}
              </button>
            );
          })}
        </div>

        <div className="filter-bar__tools">
          <div className="filter-search">
            <Search size={15} strokeWidth={1.7} className="filter-search__icon" aria-hidden="true" />
            <input
              type="search"
              className="filter-search__input"
              placeholder="Filter by title…"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value, false)}
              aria-label="Filter products by title"
            />
            {searchQuery && (
              <button
                type="button"
                className="filter-search__clear"
                onClick={() => onSearchChange('', false)}
                aria-label="Clear search query"
              >
                <X size={14} strokeWidth={1.8} />
              </button>
            )}
          </div>

          <div className="sort-control">
            <ArrowUpDown size={14} strokeWidth={1.7} className="sort-control__icon" aria-hidden="true" />
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              className="sort-control__select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn--ghost btn--sm reset-btn"
              onClick={onResetFilters}
            >
              <RotateCcw size={13} strokeWidth={1.8} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
