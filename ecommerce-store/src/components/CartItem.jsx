import { Minus, Plus, Trash2 } from 'lucide-react';
import { getCategoryLabel } from '../utils/categoryMap.js';
import { formatCurrency } from '../utils/formatters.js';

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const lineTotal = (Math.round(item.price * 100) * item.quantity) / 100;

  return (
    <article className="cart-item">
      <div className="cart-item__media">
        <img src={item.image} alt={item.title} className="cart-item__img" />
      </div>

      <div className="cart-item__content">
        <div className="cart-item__top">
          <div className="cart-item__heading">
            <span className="cart-item__category">{getCategoryLabel(item.category)}</span>
            <h3 className="cart-item__title">{item.title}</h3>
          </div>

          <button
            type="button"
            className="cart-item__remove"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from bag`}
          >
            <Trash2 size={15} strokeWidth={1.6} />
          </button>
        </div>

        <p className="cart-item__unit-price">{formatCurrency(item.price)} each</p>

        <div className="cart-item__bottom">
          <div className="qty-control qty-control--compact" role="group" aria-label={`Quantity for ${item.title}`}>
            <button
              type="button"
              className="qty-control__btn"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              <Minus size={13} strokeWidth={1.9} />
            </button>
            <span className="qty-control__value" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              className="qty-control__btn"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              <Plus size={13} strokeWidth={1.9} />
            </button>
          </div>

          <p className="cart-item__line-total">{formatCurrency(lineTotal)}</p>
        </div>
      </div>
    </article>
  );
}
