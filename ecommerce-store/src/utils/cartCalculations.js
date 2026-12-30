export const CART_CONFIG = Object.freeze({
  TAX_RATE: 0.08,
  FREE_SHIPPING_THRESHOLD: 150,
  FLAT_SHIPPING_FEE: 12,
});

function toCents(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Math.sign(num) * Number.EPSILON) * 100);
}

function fromCents(cents) {
  const num = Number(cents);
  if (!Number.isFinite(num)) return 0;
  return Number((num / 100).toFixed(2));
}

function normalizeQuantity(quantity) {
  const num = Number(quantity);
  if (!Number.isFinite(num)) return 0;
  return Math.floor(num);
}

function normalizeCartArray(cart) {
  return Array.isArray(cart) ? cart : [];
}

/**
 * Adds a product to the cart immutably, or increments its quantity if present.
 */
export function addToCart(cart, product, quantity = 1) {
  const current = normalizeCartArray(cart);
  const qty = normalizeQuantity(quantity);

  if (!product || product.id === undefined || product.id === null || qty <= 0) {
    return [...current];
  }

  const price = Number(product.price);
  if (!Number.isFinite(price) || price < 0) {
    return [...current];
  }

  const existingIndex = current.findIndex((item) => item.id === product.id);
  if (existingIndex !== -1) {
    return current.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: normalizeQuantity(item.quantity) + qty }
        : item
    );
  }

  const newItem = {
    id: product.id,
    title: String(product.title ?? ''),
    price: fromCents(toCents(price)),
    category: String(product.category ?? ''),
    image: String(product.image ?? ''),
    rating: product.rating
      ? {
          rate: Number(product.rating.rate) || 0,
          count: Number(product.rating.count) || 0,
        }
      : { rate: 0, count: 0 },
    quantity: qty,
  };

  return [...current, newItem];
}

/**
 * Removes an item from the cart by productId immutably.
 */
export function removeFromCart(cart, productId) {
  return normalizeCartArray(cart).filter((item) => item.id !== productId);
}

/**
 * Updates an item's quantity immutably. Removes the item if quantity <= 0.
 */
export function updateQuantity(cart, productId, quantity) {
  const current = normalizeCartArray(cart);
  const raw = Number(quantity);
  if (!Number.isFinite(raw)) {
    return [...current];
  }

  const nextQty = Math.floor(raw);
  if (nextQty <= 0) {
    return removeFromCart(current, productId);
  }

  return current.map((item) =>
    item.id === productId ? { ...item, quantity: nextQty } : item
  );
}

/**
 * Calculates the cart subtotal using integer-cent precision.
 */
export function calculateSubtotal(cart) {
  const totalCents = normalizeCartArray(cart).reduce((sum, item) => {
    const qty = normalizeQuantity(item?.quantity);
    const unitPriceCents = toCents(item?.price);
    if (qty <= 0 || unitPriceCents < 0) return sum;
    return sum + unitPriceCents * qty;
  }, 0);

  return fromCents(totalCents);
}

/**
 * Calculates estimated tax from subtotal using integer-cent rounding.
 */
export function calculateTax(subtotal, taxRate = CART_CONFIG.TAX_RATE) {
  const subtotalCents = toCents(subtotal);
  const rate = Number(taxRate);
  if (subtotalCents <= 0 || !Number.isFinite(rate) || rate <= 0) {
    return 0;
  }

  const taxCents = Math.round(subtotalCents * rate);
  return fromCents(taxCents);
}

/**
 * Calculates shipping fee: $0 when empty or at/above free-shipping threshold.
 */
export function calculateShipping(
  subtotal,
  threshold = CART_CONFIG.FREE_SHIPPING_THRESHOLD,
  shippingFee = CART_CONFIG.FLAT_SHIPPING_FEE
) {
  const subtotalCents = toCents(subtotal);
  const thresholdCents = toCents(threshold);
  const feeCents = toCents(shippingFee);

  if (subtotalCents <= 0 || feeCents <= 0) {
    return 0;
  }

  if (subtotalCents >= thresholdCents) {
    return 0;
  }

  return fromCents(feeCents);
}

/**
 * Calculates grand total from subtotal, tax, and shipping in integer cents.
 */
export function calculateTotal(subtotal, tax, shipping) {
  const totalCents = toCents(subtotal) + toCents(tax) + toCents(shipping);
  return fromCents(Math.max(0, totalCents));
}

/**
 * Returns total unit count across all items in the cart.
 */
export function getCartItemCount(cart) {
  return normalizeCartArray(cart).reduce((sum, item) => {
    const qty = normalizeQuantity(item?.quantity);
    return qty > 0 ? sum + qty : sum;
  }, 0);
}

/**
 * Returns a complete pricing and shipping-progress summary for the cart.
 */
export function getCartSummary(cart, config = CART_CONFIG) {
  const taxRate = config?.TAX_RATE ?? CART_CONFIG.TAX_RATE;
  const freeShippingThreshold =
    config?.FREE_SHIPPING_THRESHOLD ?? CART_CONFIG.FREE_SHIPPING_THRESHOLD;
  const flatShippingFee =
    config?.FLAT_SHIPPING_FEE ?? CART_CONFIG.FLAT_SHIPPING_FEE;

  const itemCount = getCartItemCount(cart);
  const subtotal = calculateSubtotal(cart);
  const tax = calculateTax(subtotal, taxRate);
  const shipping = calculateShipping(subtotal, freeShippingThreshold, flatShippingFee);
  const total = calculateTotal(subtotal, tax, shipping);

  const subtotalCents = toCents(subtotal);
  const thresholdCents = toCents(freeShippingThreshold);
  const qualifiesForFreeShipping = subtotalCents > 0 && subtotalCents >= thresholdCents;
  const remainingCents = Math.max(0, thresholdCents - subtotalCents);
  const freeShippingProgress =
    thresholdCents > 0
      ? Math.min(100, Math.round((subtotalCents / thresholdCents) * 100))
      : 100;

  return {
    itemCount,
    subtotal,
    tax,
    taxRate,
    shipping,
    total,
    freeShippingThreshold,
    flatShippingFee,
    remainingForFreeShipping: fromCents(remainingCents),
    freeShippingProgress,
    qualifiesForFreeShipping,
  };
}
