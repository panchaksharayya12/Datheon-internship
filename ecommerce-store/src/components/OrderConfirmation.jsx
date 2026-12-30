import { CheckCircle2, ArrowRight, Package, CreditCard, MapPin } from 'lucide-react';
import { formatCurrency } from '../utils/formatters.js';

export default function OrderConfirmation({ order, onContinueShopping }) {
  const taxPercent = Math.round((order.summary?.taxRate ?? 0.08) * 100);

  return (
    <div className="order-confirmation">
      <div className="order-confirmation__header">
        <div className="order-confirmation__icon" aria-hidden="true">
          <CheckCircle2 size={34} strokeWidth={1.5} />
        </div>
        <p className="eyebrow eyebrow--centered">Simulated Order Complete</p>
        <h2 id="checkout-modal-title" className="order-confirmation__title">
          Thank you, {order.customer.fullName.split(/\s+/)[0]}.
        </h2>
        <p className="order-confirmation__subtitle">
          Your order has been recorded locally for this demonstration. No real payment
          was processed and no shipment will be dispatched.
        </p>

        <div className="order-meta-strip">
          <div className="order-meta-strip__item">
            <span>Order Number</span>
            <strong className="order-number-code">{order.orderNumber}</strong>
          </div>
          <div className="order-meta-strip__item">
            <span>Order Date</span>
            <strong>{order.dateFormatted}</strong>
          </div>
          <div className="order-meta-strip__item">
            <span>Payment</span>
            <strong>{order.paymentMethodLabel}</strong>
          </div>
        </div>
      </div>

      <div className="order-confirmation__grid">
        <section className="confirmation-panel" aria-label="Shipping and payment details">
          <h3 className="confirmation-panel__title">
            <MapPin size={15} strokeWidth={1.7} aria-hidden="true" />
            <span>Shipping Details</span>
          </h3>
          <address className="confirmation-address">
            <p className="confirmation-address__name">{order.customer.fullName}</p>
            <p>{order.customer.street}</p>
            <p>
              {order.customer.city}, {order.customer.postalCode}
            </p>
            <p className="confirmation-address__email">{order.customer.email}</p>
          </address>

          <div className="confirmation-divider" />

          <h3 className="confirmation-panel__title">
            <CreditCard size={15} strokeWidth={1.7} aria-hidden="true" />
            <span>Payment Method</span>
          </h3>
          <p className="confirmation-method">{order.paymentMethodLabel}</p>
          <p className="confirmation-note">
            Simulated Checkout — No real payment is processed.
          </p>
        </section>

        <section className="confirmation-panel" aria-label="Ordered items summary">
          <h3 className="confirmation-panel__title">
            <Package size={15} strokeWidth={1.7} aria-hidden="true" />
            <span>
              Items Summary ({order.summary.itemCount}{' '}
              {order.summary.itemCount === 1 ? 'item' : 'items'})
            </span>
          </h3>

          <ul className="confirmation-items">
            {order.items.map((item) => {
              const lineTotal = (Math.round(item.price * 100) * item.quantity) / 100;
              return (
                <li key={item.id} className="confirmation-item">
                  <div className="confirmation-item__thumb">
                    <img src={item.image} alt={item.title} />
                  </div>
                  <div className="confirmation-item__info">
                    <span className="confirmation-item__title">{item.title}</span>
                    <span className="confirmation-item__qty">
                      Qty {item.quantity} × {formatCurrency(item.price)}
                    </span>
                  </div>
                  <span className="confirmation-item__total">
                    {formatCurrency(lineTotal)}
                  </span>
                </li>
              );
            })}
          </ul>

          <dl className="summary-lines summary-lines--compact">
            <div className="summary-lines__row">
              <dt>Subtotal</dt>
              <dd>{formatCurrency(order.summary.subtotal)}</dd>
            </div>
            <div className="summary-lines__row">
              <dt>Estimated Tax ({taxPercent}%)</dt>
              <dd>{formatCurrency(order.summary.tax)}</dd>
            </div>
            <div className="summary-lines__row">
              <dt>Shipping</dt>
              <dd className={order.summary.shipping === 0 ? 'summary-free' : ''}>
                {order.summary.shipping === 0
                  ? 'Free'
                  : formatCurrency(order.summary.shipping)}
              </dd>
            </div>
            <div className="summary-lines__row summary-lines__row--total">
              <dt>Total</dt>
              <dd>{formatCurrency(order.summary.total)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <div className="order-confirmation__actions">
        <button
          type="button"
          className="btn btn--primary btn--lg"
          onClick={onContinueShopping}
        >
          <span>Continue Shopping</span>
          <ArrowRight size={17} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
