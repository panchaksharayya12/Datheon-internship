import { ArrowUpRight } from 'lucide-react';
import { ALL_CATEGORY_KEY, getCategoryLabel } from '../utils/categoryMap.js';
import { CART_CONFIG } from '../utils/cartCalculations.js';
import { formatCurrency } from '../utils/formatters.js';

export default function Footer({ categories, onSelectCategory, onScrollTop }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <button type="button" className="footer__wordmark" onClick={onScrollTop}>
            <span>AURELIA</span>
            <span className="footer__wordmark-dot" aria-hidden="true" />
          </button>
          <p className="footer__blurb">
            A contemporary editorial storefront exploring live product curation, pure
            cart arithmetic, and refined interactive commerce design.
          </p>
        </div>

        <div className="footer__col">
          <h3 className="footer__heading">Collections</h3>
          <ul className="footer__list">
            <li>
              <button
                type="button"
                className="footer__link"
                onClick={() => onSelectCategory(ALL_CATEGORY_KEY, true)}
              >
                All Products
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  className="footer__link"
                  onClick={() => onSelectCategory(cat, true)}
                >
                  {getCategoryLabel(cat)}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h3 className="footer__heading">Store Details</h3>
          <ul className="footer__meta-list">
            <li>
              Complimentary shipping on orders of{' '}
              {formatCurrency(CART_CONFIG.FREE_SHIPPING_THRESHOLD)} or more.
            </li>
            <li>
              Flat {formatCurrency(CART_CONFIG.FLAT_SHIPPING_FEE)} standard shipping below
              threshold.
            </li>
            <li>Estimated {Math.round(CART_CONFIG.TAX_RATE * 100)}% tax calculated live.</li>
            <li>
              Product catalog powered by{' '}
              <a
                href="https://fakestoreapi.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer__ext-link"
              >
                <span>FakeStoreAPI</span>
                <ArrowUpRight size={13} strokeWidth={1.7} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>

        <div className="footer__col">
          <h3 className="footer__heading">Developer</h3>
          <p className="footer__dev-name">Panchaksharayya</p>
          <p className="footer__dev-note">
            Week 3 · Task 4 — E-Commerce Product Catalog &amp; Interactive Shopping Cart.
          </p>
          <a
            href="https://github.com/panchaksharayya12"
            target="_blank"
            rel="noopener noreferrer"
            className="footer__github-link"
          >
            <span>github.com/panchaksharayya12</span>
            <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>© {year} AURELIA. Simulated checkout demonstration — no real transactions.</p>
          <p>
            Crafted by{' '}
            <a
              href="https://github.com/panchaksharayya12"
              target="_blank"
              rel="noopener noreferrer"
              className="footer__ext-link"
            >
              Panchaksharayya
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
