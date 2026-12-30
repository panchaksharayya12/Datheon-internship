import { useMemo } from 'react';
import { ArrowDownRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { getCategoryLabel } from '../utils/categoryMap.js';
import { formatCurrency } from '../utils/formatters.js';

function pickSpotlightProducts(products) {
  if (!Array.isArray(products) || products.length === 0) return [];

  const desiredCategories = ['jewelery', "women's clothing", 'electronics'];
  const picked = [];
  const usedIds = new Set();

  for (const cat of desiredCategories) {
    const candidates = products
      .filter((p) => p.category === cat && !usedIds.has(p.id))
      .sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));

    if (candidates[0]) {
      picked.push(candidates[0]);
      usedIds.add(candidates[0].id);
    }
  }

  for (const item of products) {
    if (picked.length >= 3) break;
    if (!usedIds.has(item.id)) {
      picked.push(item);
      usedIds.add(item.id);
    }
  }

  return picked;
}

export default function HeroSection({
  products,
  categories,
  loading,
  error,
  onShopNow,
  onExploreCategory,
  onQuickView,
}) {
  const spotlight = useMemo(() => pickSpotlightProducts(products), [products]);
  const primaryPiece = spotlight[0] || null;
  const secondaryPieces = spotlight.slice(1, 3);

  return (
    <section id="hero" className="hero" aria-label="Featured Collection">
      <div className="container hero__grid">
        <div className="hero__content">
          <p className="eyebrow">
            <Sparkles size={13} strokeWidth={1.6} aria-hidden="true" />
            <span>Autumn / Winter Edit · No. 04</span>
          </p>

          <h1 className="hero__title">
            Quiet objects for <em>considered</em> living.
          </h1>

          <p className="hero__lead">
            Explore an edited selection of refined apparel, fine metallic jewelry, and
            precision everyday instruments—curated live and presented with studio clarity.
          </p>

          <div className="hero__actions">
            <button type="button" className="btn btn--primary btn--lg" onClick={onShopNow}>
              <span>Shop Collection</span>
              <ArrowDownRight size={17} strokeWidth={1.7} aria-hidden="true" />
            </button>

            <div className="hero__secondary-links">
              <button
                type="button"
                className="editorial-link"
                onClick={() => onExploreCategory('jewelery')}
              >
                Explore Jewelry
              </button>
              <span className="hero__link-sep" aria-hidden="true">/</span>
              <button
                type="button"
                className="editorial-link"
                onClick={() => onExploreCategory('electronics')}
              >
                Electronics
              </button>
            </div>
          </div>

          <dl className="hero__meta">
            <div className="hero__meta-item">
              <dt>Collection</dt>
              <dd>{loading ? 'Loading…' : error ? 'Unavailable' : `${products.length} Curated Pieces`}</dd>
            </div>
            <div className="hero__meta-item">
              <dt>Departments</dt>
              <dd>{categories.length} Categories</dd>
            </div>
            <div className="hero__meta-item">
              <dt>Shipping</dt>
              <dd>Free over $150</dd>
            </div>
          </dl>
        </div>

        <div className="hero__showcase" aria-label="Spotlighted collection pieces">
          {loading ? (
            <div className="hero-collage hero-collage--loading" aria-hidden="true">
              <div className="hero-card hero-card--lead skeleton-shimmer" />
              <div className="hero-collage__stack">
                <div className="hero-card hero-card--sub skeleton-shimmer" />
                <div className="hero-card hero-card--sub skeleton-shimmer" />
              </div>
            </div>
          ) : primaryPiece ? (
            <div className="hero-collage">
              <button
                type="button"
                className="hero-card hero-card--lead"
                onClick={() => onQuickView(primaryPiece)}
                aria-label={`Quick view ${primaryPiece.title}`}
              >
                <span className="hero-card__label">Editor&apos;s Spotlight</span>
                <div className="hero-card__frame">
                  <img
                    src={primaryPiece.image}
                    alt={primaryPiece.title}
                    className="hero-card__img"
                    loading="eager"
                  />
                </div>
                <div className="hero-card__caption">
                  <div>
                    <span className="hero-card__category">
                      {getCategoryLabel(primaryPiece.category)}
                    </span>
                    <span className="hero-card__name">{primaryPiece.title}</span>
                  </div>
                  <div className="hero-card__price-wrap">
                    <span className="hero-card__price">{formatCurrency(primaryPiece.price)}</span>
                    <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
                  </div>
                </div>
              </button>

              {secondaryPieces.length > 0 && (
                <div className="hero-collage__stack">
                  {secondaryPieces.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="hero-card hero-card--sub"
                      onClick={() => onQuickView(item)}
                      aria-label={`Quick view ${item.title}`}
                    >
                      <div className="hero-card__frame hero-card__frame--sub">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="hero-card__img"
                          loading="eager"
                        />
                      </div>
                      <div className="hero-card__caption hero-card__caption--compact">
                        <span className="hero-card__category">
                          {getCategoryLabel(item.category)}
                        </span>
                        <span className="hero-card__price">{formatCurrency(item.price)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="hero-archive-card">
              <span className="hero-archive-card__num">№ 04</span>
              <p className="hero-archive-card__title">AURELIA Archive</p>
              <p className="hero-archive-card__copy">
                Live catalog feed is momentarily unreachable. Use the retry control below
                to reconnect to the collection.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
