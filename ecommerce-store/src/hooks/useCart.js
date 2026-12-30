import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  addToCart,
  removeFromCart,
  updateQuantity,
  getCartSummary,
  CART_CONFIG,
} from '../utils/cartCalculations.js';
import { loadCart, saveCart, clearStoredCart } from '../utils/storage.js';

export function useCart() {
  const [items, setItems] = useState(() => loadCart());

  useEffect(() => {
    saveCart(items);
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    setItems((prev) => addToCart(prev, product, quantity));
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => removeFromCart(prev, productId));
  }, []);

  const setItemQuantity = useCallback((productId, quantity) => {
    setItems((prev) => updateQuantity(prev, productId, quantity));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    clearStoredCart();
  }, []);

  const getItemQuantity = useCallback(
    (productId) => {
      const match = items.find((item) => item.id === productId);
      return match ? match.quantity : 0;
    },
    [items]
  );

  const summary = useMemo(() => getCartSummary(items, CART_CONFIG), [items]);

  return {
    items,
    summary,
    addItem,
    removeItem,
    setItemQuantity,
    clearCart,
    getItemQuantity,
  };
}
