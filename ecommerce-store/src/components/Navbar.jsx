import { useState, useEffect, useRef } from 'react';
import { Menu, X, Search, ShoppingBag } from 'lucide-react';
import { ALL_CATEGORY_KEY, getCategoryLabel } from '../utils/categoryMap.js';

export default function Navbar({
  categories,
  activeCategory,
  activeNav,
  searchQuery,
  cartCount,
  onSelectHome,
  onSelectCategory,
  onSearchChange,
  onOpenCart,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [badgeAnimating, setBadgeAnimating] = useState(false);
  const prevCountRef = useRef(cartCount);
  const desktopSearchRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (cartCount !== prevCountRef.current) {
      prevCountRef.current = cartCount;
      setBadgeAnimating(true);
      const timer = setTimeout(() => setBadgeAnimating(false), 380);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [cartCount]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  const navItems = [
    { key: 'home', label: 'Home', type: 'home' },
    { key: ALL_CATEGORY_KEY, label: 'All Products', type: 'category' },
    ...categories.map((cat) => ({
      key: cat,
      label: getCategoryLabel(cat),
      type: 'category',
    })),
  ];

  const handleNavClick = (item) => {
    setMobileMenuOpen(false);
    if (item.type === 'home') {
      onSelectHome();
    } else {
      onSelectCategory(item.key, true);
    }
  };

  const isNavItemActive = (item) => {
    if (item.type === 'home') return activeNav === 'home';
    return activeNav !== 'home' && activeCategory === item.key;
  };

  return (
    <header className={`site-header${scrolled ? ' site-header--scrolled' : ''}`}>
      <div className="announcement-bar" role="region" aria-label="Store announcements">
        <p className="announcement-bar__text">
          <span>Complimentary shipping on orders over $150</span>
          <span className="announcement-bar__sep" aria-hidden="true">·</span>
          <span>Curated live catalog via FakeStoreAPI</span>
        </p>
      </div>

      <div className="navbar">
        <div className="container navbar__inner">
          <div className="navbar__left">
            <button
              type="button"
              className="icon-btn navbar__menu-btn"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X size={20} strokeWidth={1.6} /> : <Menu size={20} strokeWidth={1.6} />}
            </button>

            <button
              type="button"
              className="brand-mark"
              onClick={() => {
                setMobileMenuOpen(false);
                onSelectHome();
              }}
              aria-label="AURELIA Home"
            >
              <span className="brand-mark__word">AURELIA</span>
              <span className="brand-mark__dot" aria-hidden="true" />
            </button>
          </div>

          <nav className="navbar__links" aria-label="Primary">
            {navItems.map((item) => {
              const active = isNavItemActive(item);
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`nav-link${active ? ' nav-link--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNavClick(item)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="navbar__actions">
            <div
              className={`navbar-search${searchFocused || searchQuery ? ' navbar-search--active' : ''}`}
            >
              <Search
                size={16}
                strokeWidth={1.7}
                className="navbar-search__icon"
                aria-hidden="true"
                onClick={() => desktopSearchRef.current?.focus()}
              />
              <input
                ref={desktopSearchRef}
                type="search"
                className="navbar-search__input"
                placeholder="Search collection…"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value, true)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                aria-label="Search products"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="navbar-search__clear"
                  onClick={() => {
                    onSearchChange('', false);
                    desktopSearchRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <X size={14} strokeWidth={1.8} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="cart-trigger"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            >
              <ShoppingBag size={20} strokeWidth={1.6} aria-hidden="true" />
              <span
                className={`cart-trigger__badge${badgeAnimating ? ' cart-trigger__badge--pulse' : ''}${
                  cartCount === 0 ? ' cart-trigger__badge--empty' : ''
                }`}
                aria-live="polite"
                aria-atomic="true"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-navigation" className="mobile-drawer" role="region" aria-label="Mobile menu">
          <div className="container mobile-drawer__inner">
            <div className="mobile-search">
              <Search size={16} strokeWidth={1.7} className="mobile-search__icon" aria-hidden="true" />
              <input
                type="search"
                className="mobile-search__input"
                placeholder="Search pieces by title…"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value, false)}
                aria-label="Search products"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="mobile-search__clear"
                  onClick={() => onSearchChange('', false)}
                  aria-label="Clear search"
                >
                  <X size={15} strokeWidth={1.8} />
                </button>
              )}
            </div>

            <nav className="mobile-drawer__links" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const active = isNavItemActive(item);
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`mobile-nav-link${active ? ' mobile-nav-link--active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handleNavClick(item)}
                  >
                    <span>{item.label}</span>
                    {active && <span className="mobile-nav-link__dot" aria-hidden="true" />}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
