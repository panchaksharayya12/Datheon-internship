import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { fetchProducts } from '../services/productApi.js';
import { CATEGORY_ORDER } from '../utils/categoryMap.js';

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const load = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchProducts({ signal: controller.signal });
      if (!controller.signal.aborted) {
        setProducts(data);
        setLoading(false);
      }
    } catch (err) {
      if (err?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }
      setError(err?.message || 'Unable to load products right now.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [load]);

  const categories = useMemo(() => {
    if (products.length === 0) {
      return [...CATEGORY_ORDER];
    }

    const present = new Set(products.map((p) => p.category).filter(Boolean));
    const ordered = CATEGORY_ORDER.filter((cat) => present.has(cat));
    const extras = [...present].filter((cat) => !CATEGORY_ORDER.includes(cat)).sort();
    return [...ordered, ...extras];
  }, [products]);

  return {
    products,
    categories,
    loading,
    error,
    refetch: load,
  };
}
