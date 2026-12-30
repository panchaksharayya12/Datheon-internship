export default function SkeletonGrid({ count = 8 }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card" aria-hidden="true">
          <div className="skeleton-card__media skeleton-shimmer" />
          <div className="skeleton-card__body">
            <div className="skeleton-line skeleton-line--xs skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--md skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--sm skeleton-shimmer" />
            <div className="skeleton-card__footer">
              <div className="skeleton-line skeleton-line--price skeleton-shimmer" />
              <div className="skeleton-btn skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
