import { useState, useEffect, useRef } from 'react';
import { X, Minus, Plus, ShoppingBag, Check, Truck, ShieldCheck } from 'lucide-react';
import { RatingStars } from './ProductCard.jsx';
import { getCategoryLabel } from '../utils/categoryMap.js';
import { formatCurrency, formatRating } from '../utils/formatters.js';
import { CART_CONFIG } from '../utils/cartCalculations.js';

export default function ProductDetailModal({
  product,
  quantityInCart = 0,
  onClose,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return undefined;

    prevFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [product, onClose]);

  if (!product) return null;

  const rate = product.rating?.rate ?? 0;
  const count = product.rating?.count ?? 0;
  const lineTotal = (Math.round(product.price * 100) * quantity) / 100;

  const handleDecrement = () => setQuantity((q) => Math.max(1, q - 1));
  const handleIncrement = () => setQuantity((q) => Math.min(99, q + 1));

  const handleQuantityInput = (e) => {
    const raw = parseInt(e.target.value, 10);
    if (Number.isNaN(raw)) {
      setQuantity(1);
      return;
    }
    setQuantity(Math.max(1, Math.min(99, raw)));
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal product-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <button
          ref={closeBtnRef}
          type="button"
          className="modal__close"
          onClick={onClose}
          aria-label="Close product details"
        >
          <X size={20} strokeWidth={1.6} />
        </button>

        <div className="product-modal__grid">
          <div className="product-modal__media">
            <div className="product-modal__frame">
              <img
                src={product.image}
                alt={product.title}
                className="product-modal__img"
              />
            </div>
          </div>

          <div className="product-modal__details">
            <span className="product-modal__category">
              {getCategoryLabel(product.category)}
            </span>

            <h2 id="product-modal-title" className="product-modal__title">
              {product.title}
            </h2>

            <div className="product-modal__rating-row">
              <span
                className="rating-group"
                aria-label={`Rated ${formatRating(rate)} out of 5 from ${count} reviews`}
              >
                <RatingStars rate={rate} size={15} />
                <span className="rating-group__score">{formatRating(rate)}</span>
                <span className="rating-group__count">({count} reviews)</span>
              </span>

              {quantityInCart > 0 && (
                <span className="in-bag-pill">{quantityInCart} in bag</span>
              )}
            </div>

            <p className="product-modal__price">{formatCurrency(product.price)}</p>

            <p className="product-modal__description">{product.description}</p>

            <div className="product-modal__purchase">
              <div className="qty-control" role="group" aria-label="Select quantity">
                <button
                  type="button"
                  className="qty-control__btn"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} strokeWidth={1.8} />
                </button>
                <input
                  type="number"
                  className="qty-control__input"
                  min="1"
                  max="99"
                  value={quantity}
                  onChange={handleQuantityInput}
                  aria-label="Quantity"
                />
                <button
                  type="button"
                  className="qty-control__btn"
                  onClick={handleIncrement}
                  disabled={quantity >= 99}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} strokeWidth={1.8} />
                </button>
              </div>

              <button
                type="button"
                className={`btn btn--primary btn--lg product-modal__add-btn${
                  justAdded ? ' btn--added' : ''
                }`}
                onClick={handleAdd}
              >
                {justAdded ? (
                  <>
                    <Check size={17} strokeWidth={2.2} aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={17} strokeWidth={1.7} aria-hidden="true" />
                    <span>
                      Add to Cart · {formatCurrency(lineTotal)}
                    </span>
                  </>
                )}
              </button>
            </div>

            <ul className="product-modal__assurances">
              <li>
                <Truck size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>
                  Complimentary shipping over{' '}
                  {formatCurrency(CART_CONFIG.FREE_SHIPPING_THRESHOLD)}
                </span>
              </li>
              <li>
                <ShieldCheck size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>Simulated storefront checkout — no real charges applied</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
