import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createSeedTransactions,
  estimateStorageBytes,
  loadSettings,
  loadTransactions,
  saveSettings,
  saveTransactions,
} from '../utils/storage.js';
import { CURRENCIES, DEFAULT_CURRENCY } from '../utils/constants.js';

function createTransactionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useTransactions(addToast) {
  const initialRef = useRef(null);
  if (initialRef.current === null) {
    initialRef.current = loadTransactions();
  }

  const [transactions, setTransactions] = useState(
    () => initialRef.current.transactions
  );
  const [settings, setSettings] = useState(() => loadSettings());
  const [storageWarning, setStorageWarning] = useState(
    () => initialRef.current.warning
  );
  const [storageBytes, setStorageBytes] = useState(() => estimateStorageBytes());
  const warningShownRef = useRef(false);

  useEffect(() => {
    if (storageWarning && !warningShownRef.current && addToast) {
      warningShownRef.current = true;
      addToast({
        type: 'warning',
        title: 'Storage notice',
        message: storageWarning,
        duration: 5500,
      });
    }
  }, [storageWarning, addToast]);

  const persist = useCallback(
    (nextTransactions) => {
      const result = saveTransactions(nextTransactions);
      setStorageBytes(estimateStorageBytes());
      if (!result.ok && addToast) {
        addToast({
          type: 'error',
          title: 'Save failed',
          message: result.error,
          duration: 5000,
        });
      }
      return result.ok;
    },
    [addToast]
  );

  const addTransaction = useCallback(
    (payload) => {
      const record = {
        ...payload,
        id: createTransactionId(),
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => {
        const next = [record, ...prev];
        persist(next);
        return next;
      });
      setStorageWarning(null);
      return record;
    },
    [persist]
  );

  const updateTransaction = useCallback(
    (id, payload) => {
      let updatedRecord = null;
      setTransactions((prev) => {
        const next = prev.map((tx) => {
          if (tx.id !== id) return tx;
          updatedRecord = {
            ...tx,
            ...payload,
            id: tx.id,
            updatedAt: new Date().toISOString(),
          };
          return updatedRecord;
        });
        persist(next);
        return next;
      });
      return updatedRecord;
    },
    [persist]
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions((prev) => {
        const next = prev.filter((tx) => tx.id !== id);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    persist([]);
    setStorageWarning(null);
  }, [persist]);

  const loadSampleData = useCallback(
    (anchorMonth) => {
      const seeded = createSeedTransactions(anchorMonth);
      setTransactions(seeded);
      persist(seeded);
      setStorageWarning(null);
      return seeded.length;
    },
    [persist]
  );

  const updateCurrency = useCallback(
    (currencyCode) => {
      const nextCode = CURRENCIES[currencyCode] ? currencyCode : DEFAULT_CURRENCY;
      const nextSettings = { ...settings, currency: nextCode };
      setSettings(nextSettings);
      saveSettings(nextSettings);
    },
    [settings]
  );

  return {
    transactions,
    settings,
    storageWarning,
    storageBytes,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    clearAllTransactions,
    loadSampleData,
    updateCurrency,
  };
}
