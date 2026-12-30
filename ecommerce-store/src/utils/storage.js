const CART_STORAGE_KEY = 'aurelia_cart_v1';

export function isValidCartItem(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    return false;
  }

  const hasValidId =
    (typeof item.id === 'number' && Number.isFinite(item.id)) ||
    (typeof item.id === 'string' && item.id.trim().length > 0);
  const hasValidTitle =
    typeof item.title === 'string' && item.title.trim().length > 0;
  const hasValidPrice =
    typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0;
  const hasValidImage = typeof item.image === 'string';
  const hasValidQuantity =
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0;

  return (
    hasValidId &&
    hasValidTitle &&
    hasValidPrice &&
    hasValidImage &&
    hasValidQuantity
  );
}

/**
 * Safely loads and validates persisted cart items from localStorage.
 * Returns [] if storage is empty, inaccessible, or contains malformed JSON.
 */
export function loadCart() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }

    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidCartItem).map((item) => ({
      id: item.id,
      title: item.title.trim(),
      price: item.price,
      category: typeof item.category === 'string' ? item.category : '',
      image: item.image,
      rating:
        item.rating && typeof item.rating === 'object'
          ? {
              rate: Number(item.rating.rate) || 0,
              count: Number(item.rating.count) || 0,
            }
          : { rate: 0, count: 0 },
      quantity: item.quantity,
    }));
  } catch {
    return [];
  }
}

/**
 * Safely persists the cart array to localStorage.
 */
export function saveCart(cart) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }

    const safeCart = Array.isArray(cart) ? cart.filter(isValidCartItem) : [];
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(safeCart));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredCart() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors (e.g., restricted browser privacy modes)
  }
}
