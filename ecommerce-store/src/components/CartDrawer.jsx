import { useState, useEffect, useRef } from 'react';
import { X, ArrowRight, Truck, CheckCircle2 } from 'lucide-react';
import CartItem from './CartItem.jsx';
import { formatCurrency } from '../utils/formatters.js';

function EmptyBagIllustration() {
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      fill="none"
      className="empty-bag__svg"
      aria-hidden="true"
    >
      <circle cx="56" cy="56" r="46" fill="#F1EDE6" />
      <path
        d="M36 44H76L79 84H33L36 44Z"
        fill="#FFFFFF"
        stroke="#141413"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M44 48V38C44 31.3726 49.3726 26 56 26C62.6274 26 68 31.3726 68 38V48"
        stroke="#8C6239"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M48 62H64"
        stroke="#CFC6B8"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="44" cy="49" r="1.6" fill="#141413" />
      <circle cx="68" cy="49" r="1.6" fill="#141413" />
    </svg>
  );
}

export default function CartDrawer({
  isOpen,
  items,
  summary,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return undefined;
    }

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
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEmpty = items.length === 0;
  const taxPercent = Math.round(summary.taxRate * 100);

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="cart-drawer__header">
          <div className="cart-drawer__title-group">
            <h2 id="cart-drawer-title" className="cart-drawer__title">
              Shopping Bag
            </h2>
            <span className="cart-drawer__count">
              {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close shopping bag"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        {!isEmpty && (
          <div
            className={`shipping-progress${
              summary.qualifiesForFreeShipping ? ' shipping-progress--unlocked' : ''
            }`}
          >
            <div className="shipping-progress__label">
              {summary.qualifiesForFreeShipping ? (
                <>
                  <CheckCircle2 size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span>You&apos;ve unlocked complimentary shipping</span>
                </>
              ) : (
                <>
                  <Truck size={15} strokeWidth={1.7} aria-hidden="true" />
                  <span>
                    Add <strong>{formatCurrency(summary.remainingForFreeShipping)}</strong> more
                    for free shipping
                  </span>
                </>
              )}
            </div>
            <div
              className="shipping-progress__track"
              role="progressbar"
              aria-valuenow={summary.freeShippingProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Free shipping threshold progress"
            >
              <div
                className="shipping-progress__fill"
                style={{ width: `${summary.freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="cart-drawer__body">
          {isEmpty ? (
            <div className="empty-bag">
              <EmptyBagIllustration />
              <h3 className="empty-bag__title">Your bag is empty</h3>
              <p className="empty-bag__copy">
                Discover curated apparel, fine jewelry, and modern essentials to begin your
                selection.
              </p>
              <button type="button" className="btn btn--primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </div>
          )}
        </div>

        {!isEmpty && (
          <div className="cart-drawer__footer">
            <dl className="summary-lines">
              <div className="summary-lines__row">
                <dt>Subtotal</dt>
                <dd>{formatCurrency(summary.subtotal)}</dd>
              </div>
              <div className="summary-lines__row">
                <dt>Estimated Tax ({taxPercent}%)</dt>
                <dd>{formatCurrency(summary.tax)}</dd>
              </div>
              <div className="summary-lines__row">
                <dt>Shipping</dt>
                <dd className={summary.shipping === 0 ? 'summary-free' : ''}>
                  {summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}
                </dd>
              </div>
              <div className="summary-lines__row summary-lines__row--total">
                <dt>Total</dt>
                <dd>{formatCurrency(summary.total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              className="btn btn--primary btn--lg btn--full"
              onClick={onCheckout}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={17} strokeWidth={1.7} aria-hidden="true" />
            </button>

            <div className="cart-drawer__clear-row">
              {confirmClear ? (
                <div className="clear-confirm" role="group" aria-label="Confirm clear cart">
                  <span>Clear all items?</span>
                  <button
                    type="button"
                    className="text-btn text-btn--danger"
                    onClick={() => {
                      onClearCart();
                      setConfirmClear(false);
                    }}
                  >
                    Yes, clear
                  </button>
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => setConfirmClear(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => setConfirmClear(true)}
                >
                  Clear Cart
                </button>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
