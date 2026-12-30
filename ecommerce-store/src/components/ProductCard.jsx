import { useState, useRef, useEffect } from 'react';
import { Eye, ShoppingBag, Check, Star } from 'lucide-react';
import { getCategoryLabel } from '../utils/categoryMap.js';
import { formatCurrency, formatRating } from '../utils/formatters.js';

export function RatingStars({ rate = 0, size = 13 }) {
  const clamped = Math.max(0, Math.min(5, Number(rate) || 0));
  const fillPercent = `${(clamped / 5) * 100}%`;

  return (
    <span className="star-rating" aria-hidden="true">
      <span className="star-rating__track">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={size} strokeWidth={1.4} className="star-rating__empty" />
        ))}
      </span>
      <span className="star-rating__fill" style={{ width: fillPercent }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={size} strokeWidth={1.4} className="star-rating__solid" />
        ))}
      </span>
    </span>
  );
}

export default function ProductCard({
  product,
  quantityInCart = 0,
  onAddToCart,
  onQuickView,
}) {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAdd = () => {
    onAddToCart(product, 1);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1250);
  };

  const rate = product.rating?.rate ?? 0;
  const count = product.rating?.count ?? 0;

  return (
    <article className="product-card">
      <div className="product-card__media">
        <button
          type="button"
          className="product-card__image-btn"
          onClick={() => onQuickView(product)}
          aria-label={`View details for ${product.title}`}
        >
          <img
            src={product.image}
            alt={product.title}
            className="product-card__img"
            loading="lazy"
          />
        </button>

        <span className="product-card__badge">{getCategoryLabel(product.category)}</span>

        <button
          type="button"
          className="product-card__quickview"
          onClick={() => onQuickView(product)}
          aria-label={`Quick view ${product.title}`}
        >
          <Eye size={14} strokeWidth={1.7} aria-hidden="true" />
          <span>Quick View</span>
        </button>
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span
            className="rating-group"
            aria-label={`Rated ${formatRating(rate)} out of 5 from ${count} reviews`}
          >
            <RatingStars rate={rate} size={12} />
            <span className="rating-group__score">{formatRating(rate)}</span>
            <span className="rating-group__count">({count})</span>
          </span>
        </div>

        <h3 className="product-card__title">
          <button
            type="button"
            className="product-card__title-btn"
            onClick={() => onQuickView(product)}
          >
            {product.title}
          </button>
        </h3>

        <div className="product-card__footer">
          <p className="product-card__price">{formatCurrency(product.price)}</p>

          <button
            type="button"
            className={`btn btn--card${justAdded ? ' btn--added' : ''}`}
            onClick={handleAdd}
          >
            {justAdded ? (
              <>
                <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag size={14} strokeWidth={1.7} aria-hidden="true" />
                <span>
                  Add to Cart{quantityInCart > 0 ? ` (${quantityInCart})` : ''}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
