import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Navbar from '../components/Navbar.jsx';
import HeroSection from '../components/HeroSection.jsx';
import FilterBar from '../components/FilterBar.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import CartDrawer from '../components/CartDrawer.jsx';
import CheckoutModal from '../components/CheckoutModal.jsx';
import ToastContainer from '../components/ToastContainer.jsx';
import Footer from '../components/Footer.jsx';
import { useProducts } from '../hooks/useProducts.js';
import { useCart } from '../hooks/useCart.js';
import { useToast } from '../hooks/useToast.js';
import { ALL_CATEGORY_KEY, getCategoryLabel } from '../utils/categoryMap.js';

export default function StorefrontPage() {
  const { products, categories, loading, error, refetch } = useProducts();
  const {
    items: cartItems,
    summary: cartSummary,
    addItem,
    removeItem,
    setItemQuantity,
    clearCart,
    getItemQuantity,
  } = useCart();
  const { toasts, showToast, dismissToast } = useToast();

  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY_KEY);
  const [activeNav, setActiveNav] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const catalogRef = useRef(null);

  const hasOverlayOpen = Boolean(selectedProduct) || isCartOpen || isCheckoutOpen;

  useEffect(() => {
    if (!hasOverlayOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [hasOverlayOpen]);

  const scrollToCatalog = useCallback(() => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectHome = useCallback(() => {
    setActiveCategory(ALL_CATEGORY_KEY);
    setActiveNav('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectCategory = useCallback(
    (category, shouldScroll = false) => {
      setActiveCategory(category);
      setActiveNav('catalog');
      if (shouldScroll) {
        requestAnimationFrame(() => scrollToCatalog());
      }
    },
    [scrollToCatalog]
  );

  const handleSearchChange = useCallback(
    (value, shouldScrollToCatalog = false) => {
      setSearchQuery(value);
      if (value.trim()) {
        setActiveNav('catalog');
        if (shouldScrollToCatalog && window.scrollY < 320) {
          requestAnimationFrame(() => scrollToCatalog());
        }
      }
    },
    [scrollToCatalog]
  );

  const handleResetFilters = useCallback(() => {
    setActiveCategory(ALL_CATEGORY_KEY);
    setSearchQuery('');
    setSortBy('featured');
    setActiveNav('catalog');
    showToast('Filters reset to show all products.', 'info', 2200);
  }, [showToast]);

  const handleAddToCart = useCallback(
    (product, quantity = 1) => {
      addItem(product, quantity);
      const shortTitle =
        product.title.length > 36 ? `${product.title.slice(0, 36).trim()}…` : product.title;
      showToast(
        quantity > 1
          ? `Added ${quantity} × ${shortTitle} to bag.`
          : `Added ${shortTitle} to bag.`,
        'success'
      );
    },
    [addItem, showToast]
  );

  const handleRemoveCartItem = useCallback(
    (productId) => {
      const target = cartItems.find((i) => i.id === productId);
      removeItem(productId);
      if (target) {
        const shortTitle =
          target.title.length > 32 ? `${target.title.slice(0, 32).trim()}…` : target.title;
        showToast(`Removed ${shortTitle} from bag.`, 'info', 2400);
      }
    },
    [cartItems, removeItem, showToast]
  );

  const handleClearCart = useCallback(() => {
    clearCart();
    showToast('Your shopping bag has been cleared.', 'info', 2400);
  }, [clearCart, showToast]);

  const handleProceedToCheckout = useCallback(() => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const handleCloseCheckout = useCallback(() => {
    setIsCheckoutOpen(false);
  }, []);

  const handleOrderComplete = useCallback(() => {
    clearCart();
    setIsCheckoutOpen(false);
    setActiveCategory(ALL_CATEGORY_KEY);
    setSearchQuery('');
    setSortBy('featured');
    setActiveNav('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Thank you for exploring our simulated checkout.', 'success', 3400);
  }, [clearCart, showToast]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      const categoryMatch =
        activeCategory === ALL_CATEGORY_KEY || product.category === activeCategory;
      if (!categoryMatch) return false;

      if (!query) return true;
      const titleMatch = product.title.toLowerCase().includes(query);
      const labelMatch = getCategoryLabel(product.category).toLowerCase().includes(query);
      return titleMatch || labelMatch;
    });

    const sorted = [...matched];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => {
          const diff = (b.rating?.rate || 0) - (a.rating?.rate || 0);
          return diff !== 0 ? diff : (b.rating?.count || 0) - (a.rating?.count || 0);
        });
        break;
      case 'featured':
      default:
        break;
    }

    return sorted;
  }, [products, activeCategory, searchQuery, sortBy]);

  const hasActiveFilters =
    activeCategory !== ALL_CATEGORY_KEY ||
    searchQuery.trim().length > 0 ||
    sortBy !== 'featured';

  return (
    <div className="app-shell">
      <a href="#catalog" className="skip-link">
        Skip to catalog
      </a>

      <Navbar
        categories={categories}
        activeCategory={activeCategory}
        activeNav={activeNav}
        searchQuery={searchQuery}
        cartCount={cartSummary.itemCount}
        onSelectHome={handleSelectHome}
        onSelectCategory={handleSelectCategory}
        onSearchChange={handleSearchChange}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="main-content">
        <HeroSection
          products={products}
          categories={categories}
          loading={loading}
          error={error}
          onShopNow={() => {
            setActiveNav('catalog');
            scrollToCatalog();
          }}
          onExploreCategory={(cat) => handleSelectCategory(cat, true)}
          onQuickView={setSelectedProduct}
        />

        <section
          id="catalog"
          ref={catalogRef}
          className="catalog-section"
          aria-label="Product catalog section"
        >
          <div className="container">
            <FilterBar
              categories={categories}
              activeCategory={activeCategory}
              searchQuery={searchQuery}
              sortBy={sortBy}
              totalCount={products.length}
              filteredCount={filteredProducts.length}
              loading={loading}
              hasActiveFilters={hasActiveFilters}
              onSelectCategory={handleSelectCategory}
              onSearchChange={handleSearchChange}
              onSortChange={setSortBy}
              onResetFilters={handleResetFilters}
            />

            <ProductGrid
              products={filteredProducts}
              loading={loading}
              error={error}
              searchQuery={searchQuery}
              activeCategory={activeCategory}
              getItemQuantity={getItemQuantity}
              onAddToCart={handleAddToCart}
              onQuickView={setSelectedProduct}
              onRetry={refetch}
              onResetFilters={handleResetFilters}
            />
          </div>
        </section>
      </main>

      <Footer
        categories={categories}
        onSelectCategory={handleSelectCategory}
        onScrollTop={handleSelectHome}
      />

      <ProductDetailModal
        product={selectedProduct}
        quantityInCart={selectedProduct ? getItemQuantity(selectedProduct.id) : 0}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        summary={cartSummary}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={setItemQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckout={handleProceedToCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cartItems}
        summary={cartSummary}
        onClose={handleCloseCheckout}
        onOrderComplete={handleOrderComplete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
