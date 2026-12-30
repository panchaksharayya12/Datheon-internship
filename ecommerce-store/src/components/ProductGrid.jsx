import ProductCard from './ProductCard.jsx';
import SkeletonGrid from './SkeletonGrid.jsx';
import EmptyState from './EmptyState.jsx';

export default function ProductGrid({
  products,
  loading,
  error,
  searchQuery,
  activeCategory,
  getItemQuantity,
  onAddToCart,
  onQuickView,
  onRetry,
  onResetFilters,
}) {
  if (loading) {
    return <SkeletonGrid count={8} />;
  }

  if (error) {
    return (
      <EmptyState
        variant="error"
        title="Unable to Load Collection"
        message={error}
        actionLabel="Try Again"
        onAction={onRetry}
      />
    );
  }

  if (!products || products.length === 0) {
    const querySnippet = searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : '';
    const message =
      activeCategory !== 'all'
        ? `No pieces found${querySnippet} in this collection. Try clearing your search or exploring all products.`
        : `No pieces found${querySnippet}. Try adjusting your keywords or resetting your filters.`;

    return (
      <EmptyState
        variant="empty"
        title="No matching pieces found"
        message={message}
        actionLabel="Reset All Filters"
        onAction={onResetFilters}
      />
    );
  }

  return (
    <div className="product-grid" aria-label="Product catalog">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          quantityInCart={getItemQuantity(product.id)}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
}
