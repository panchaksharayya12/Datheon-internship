import { useState, useEffect, useRef } from 'react';
import {
  X,
  Info,
  CreditCard,
  Smartphone,
  Banknote,
  Lock,
  ArrowLeft,
} from 'lucide-react';
import OrderConfirmation from './OrderConfirmation.jsx';
import {
  formatCurrency,
  formatOrderDate,
  generateOrderNumber,
} from '../utils/formatters.js';

const PAYMENT_METHODS = [
  {
    id: 'card',
    label: 'Credit / Debit Card',
    hint: 'Simulated card authorization',
    Icon: CreditCard,
  },
  {
    id: 'upi',
    label: 'UPI',
    hint: 'Simulated instant UPI request',
    Icon: Smartphone,
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    hint: 'Simulated pay-on-delivery option',
    Icon: Banknote,
  },
];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  street: '',
  city: '',
  postalCode: '',
  paymentMethod: 'card',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\s-]{2,10}$/;

function validateForm(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address (e.g., name@example.com).';
  }

  if (!values.street.trim()) {
    errors.street = 'Please enter your street address.';
  } else if (values.street.trim().length < 6) {
    errors.street = 'Please enter a complete street address (at least 6 characters).';
  }

  if (!values.city.trim()) {
    errors.city = 'Please enter your city.';
  } else if (values.city.trim().length < 2) {
    errors.city = 'City name must be at least 2 characters.';
  }

  if (!values.postalCode.trim()) {
    errors.postalCode = 'Please enter your postal code.';
  } else if (!POSTAL_PATTERN.test(values.postalCode.trim())) {
    errors.postalCode = 'Enter a valid postal code (3–11 letters or digits).';
  }

  if (!PAYMENT_METHODS.some((m) => m.id === values.paymentMethod)) {
    errors.paymentMethod = 'Please select a payment method.';
  }

  return errors;
}

export default function CheckoutModal({
  isOpen,
  items,
  summary,
  onClose,
  onOrderComplete,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const closeBtnRef = useRef(null);
  const formRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setForm(INITIAL_FORM);
      setErrors({});
      setTouched({});
      setConfirmedOrder(null);
      return undefined;
    }

    prevFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (confirmedOrder) {
          onOrderComplete();
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [isOpen, confirmedOrder, onClose, onOrderComplete]);

  if (!isOpen) return null;

  const handleDismiss = () => {
    if (confirmedOrder) {
      onOrderComplete();
    } else {
      onClose();
    }
  };

  const handleChange = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (touched[field]) {
      const nextErrors = validateForm(nextForm);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateForm(form);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    setErrors(validationErrors);
    setTouched({
      fullName: true,
      email: true,
      street: true,
      city: true,
      postalCode: true,
      paymentMethod: true,
    });

    const firstInvalidField = Object.keys(validationErrors)[0];
    if (firstInvalidField) {
      const targetEl = formRef.current?.querySelector(`[name="${firstInvalidField}"]`);
      targetEl?.focus();
      return;
    }

    const now = new Date();
    const methodObj = PAYMENT_METHODS.find((m) => m.id === form.paymentMethod);

    setConfirmedOrder({
      orderNumber: generateOrderNumber(now),
      dateFormatted: formatOrderDate(now),
      customer: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
      },
      paymentMethod: form.paymentMethod,
      paymentMethodLabel: methodObj?.label ?? 'Credit / Debit Card',
      items: items.map((item) => ({ ...item })),
      summary: { ...summary },
    });
  };

  const taxPercent = Math.round(summary.taxRate * 100);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
    >
      <div
        className={`modal checkout-modal${confirmedOrder ? ' checkout-modal--confirmed' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
      >
        <button
          ref={closeBtnRef}
          type="button"
          className="modal__close"
          onClick={handleDismiss}
          aria-label={confirmedOrder ? 'Close confirmation and continue shopping' : 'Close checkout'}
        >
          <X size={20} strokeWidth={1.6} />
        </button>

        {confirmedOrder ? (
          <OrderConfirmation
            order={confirmedOrder}
            onContinueShopping={onOrderComplete}
          />
        ) : (
          <div className="checkout-layout">
            <div className="checkout-main">
              <div className="checkout-header">
                <button
                  type="button"
                  className="editorial-back-link"
                  onClick={onClose}
                >
                  <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span>Return to bag</span>
                </button>
                <h2 id="checkout-modal-title" className="checkout-title">
                  Checkout
                </h2>
              </div>

              <div className="simulated-banner" role="note">
                <Info size={17} strokeWidth={1.8} aria-hidden="true" />
                <p>
                  <strong>Simulated Checkout — No real payment is processed.</strong>{' '}
                  Enter sample contact and shipping details to preview the order confirmation.
                </p>
              </div>

              <form ref={formRef} className="checkout-form" onSubmit={handleSubmit} noValidate>
                <fieldset className="form-section">
                  <legend className="form-section__legend">Contact &amp; Shipping</legend>

                  <div className="form-grid">
                    <div className="form-field form-field--full">
                      <label htmlFor="checkout-name" className="form-label">
                        Full Name <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="checkout-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        className={`form-input${errors.fullName ? ' form-input--error' : ''}`}
                        placeholder="Aarav Nair"
                        value={form.fullName}
                        onChange={(e) => handleChange('fullName', e.target.value)}
                        onBlur={() => handleBlur('fullName')}
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                      />
                      {errors.fullName && (
                        <p id="err-fullName" className="form-error" role="alert">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="form-field form-field--full">
                      <label htmlFor="checkout-email" className="form-label">
                        Email Address <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="checkout-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className={`form-input${errors.email ? ' form-input--error' : ''}`}
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        onBlur={() => handleBlur('email')}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'err-email' : undefined}
                      />
                      {errors.email && (
                        <p id="err-email" className="form-error" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div className="form-field form-field--full">
                      <label htmlFor="checkout-street" className="form-label">
                        Street Address <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="checkout-street"
                        name="street"
                        type="text"
                        autoComplete="street-address"
                        className={`form-input${errors.street ? ' form-input--error' : ''}`}
                        placeholder="42 Indiranagar 100 Feet Road, Apt 4B"
                        value={form.street}
                        onChange={(e) => handleChange('street', e.target.value)}
                        onBlur={() => handleBlur('street')}
                        aria-invalid={Boolean(errors.street)}
                        aria-describedby={errors.street ? 'err-street' : undefined}
                      />
                      {errors.street && (
                        <p id="err-street" className="form-error" role="alert">
                          {errors.street}
                        </p>
                      )}
                    </div>

                    <div className="form-field">
                      <label htmlFor="checkout-city" className="form-label">
                        City <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="checkout-city"
                        name="city"
                        type="text"
                        autoComplete="address-level2"
                        className={`form-input${errors.city ? ' form-input--error' : ''}`}
                        placeholder="Bengaluru"
                        value={form.city}
                        onChange={(e) => handleChange('city', e.target.value)}
                        onBlur={() => handleBlur('city')}
                        aria-invalid={Boolean(errors.city)}
                        aria-describedby={errors.city ? 'err-city' : undefined}
                      />
                      {errors.city && (
                        <p id="err-city" className="form-error" role="alert">
                          {errors.city}
                        </p>
                      )}
                    </div>

                    <div className="form-field">
                      <label htmlFor="checkout-postal" className="form-label">
                        Postal Code <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="checkout-postal"
                        name="postalCode"
                        type="text"
                        autoComplete="postal-code"
                        className={`form-input${errors.postalCode ? ' form-input--error' : ''}`}
                        placeholder="560038"
                        value={form.postalCode}
                        onChange={(e) => handleChange('postalCode', e.target.value)}
                        onBlur={() => handleBlur('postalCode')}
                        aria-invalid={Boolean(errors.postalCode)}
                        aria-describedby={errors.postalCode ? 'err-postalCode' : undefined}
                      />
                      {errors.postalCode && (
                        <p id="err-postalCode" className="form-error" role="alert">
                          {errors.postalCode}
                        </p>
                      )}
                    </div>
                  </div>
                </fieldset>

                <fieldset className="form-section">
                  <legend className="form-section__legend">Payment Method</legend>
                  <div className="payment-options">
                    {PAYMENT_METHODS.map(({ id, label, hint, Icon }) => {
                      const selected = form.paymentMethod === id;
                      return (
                        <label
                          key={id}
                          className={`payment-option${selected ? ' payment-option--selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={id}
                            checked={selected}
                            onChange={() => handleChange('paymentMethod', id)}
                            className="sr-only"
                          />
                          <span className="payment-option__radio" aria-hidden="true" />
                          <Icon size={18} strokeWidth={1.6} className="payment-option__icon" aria-hidden="true" />
                          <span className="payment-option__text">
                            <span className="payment-option__label">{label}</span>
                            <span className="payment-option__hint">{hint}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.paymentMethod && (
                    <p className="form-error" role="alert">
                      {errors.paymentMethod}
                    </p>
                  )}
                </fieldset>

                <button type="submit" className="btn btn--primary btn--lg btn--full checkout-submit">
                  <Lock size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span>Place Simulated Order · {formatCurrency(summary.total)}</span>
                </button>
              </form>
            </div>

            <aside className="checkout-summary" aria-label="Order summary">
              <h3 className="checkout-summary__title">
                Order Summary
                <span>{summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}</span>
              </h3>

              <ul className="checkout-items">
                {items.map((item) => {
                  const lineTotal = (Math.round(item.price * 100) * item.quantity) / 100;
                  return (
                    <li key={item.id} className="checkout-item">
                      <div className="checkout-item__thumb">
                        <img src={item.image} alt={item.title} />
                        <span className="checkout-item__qty-badge" aria-label={`Quantity ${item.quantity}`}>
                          {item.quantity}
                        </span>
                      </div>
                      <div className="checkout-item__info">
                        <span className="checkout-item__title">{item.title}</span>
                        <span className="checkout-item__unit">{formatCurrency(item.price)} each</span>
                      </div>
                      <span className="checkout-item__total">{formatCurrency(lineTotal)}</span>
                    </li>
                  );
                })}
              </ul>

              <dl className="summary-lines summary-lines--compact">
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
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
