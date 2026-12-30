import { useCallback, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import TransactionForm from './components/TransactionForm.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import Footer from './components/Footer.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { useToast } from './hooks/useToast.js';
import { useTransactions } from './hooks/useTransactions.js';
import { summariseTransactions } from './utils/calculations.js';
import { getCurrentYearMonth } from './utils/formatters.js';
import { exportTransactionsToJson } from './utils/storage.js';

export default function App() {
  const { toasts, addToast, dismissToast } = useToast();
  const {
    transactions,
    settings,
    storageBytes,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    clearAllTransactions,
    loadSampleData,
    updateCurrency,
  } = useTransactions(addToast);

  const [activePage, setActivePage] = useState('dashboard');
  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentYearMonth());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Synced filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Transaction modal state
  const [formState, setFormState] = useState({
    isOpen: false,
    mode: 'add',
    transaction: null,
    initialType: 'expense',
  });

  // Confirmation modal state
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    kind: null, // 'delete' | 'clear' | 'sample'
    target: null,
  });

  const summary = useMemo(
    () => summariseTransactions(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setSortBy('newest');
  }, []);

  const handleNavigate = useCallback((pageId) => {
    setActivePage(pageId);
    setCategoryFilter('all');
    if (pageId === 'income' || pageId === 'expenses') {
      setTypeFilter('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAddModal = useCallback(
    (preferredType) => {
      const resolvedType =
        preferredType || (activePage === 'income' ? 'income' : 'expense');
      setFormState({
        isOpen: true,
        mode: 'add',
        transaction: null,
        initialType: resolvedType,
      });
    },
    [activePage]
  );

  const openEditModal = useCallback((transaction) => {
    setFormState({
      isOpen: true,
      mode: 'edit',
      transaction,
      initialType: transaction.type,
    });
  }, []);

  const closeFormModal = useCallback(() => {
    setFormState((prev) => ({ ...prev, isOpen: false, transaction: null }));
  }, []);

  const handleFormSubmit = useCallback(
    (payload) => {
      if (formState.mode === 'edit' && formState.transaction) {
        updateTransaction(formState.transaction.id, payload);
        addToast({
          type: 'success',
          title: 'Transaction updated',
          message: `"${payload.title}" has been saved.`,
        });
      } else {
        addTransaction(payload);
        const txMonth = payload.date.slice(0, 7);
        if (txMonth !== selectedMonth) {
          setSelectedMonth(txMonth);
        }
        addToast({
          type: 'success',
          title: `${payload.type === 'income' ? 'Income' : 'Expense'} added`,
          message: `"${payload.title}" recorded for ${payload.date}.`,
        });
      }
      closeFormModal();
    },
    [formState, addTransaction, updateTransaction, selectedMonth, addToast, closeFormModal]
  );

  const requestDelete = useCallback((transaction) => {
    setConfirmState({ isOpen: true, kind: 'delete', target: transaction });
  }, []);

  const requestClearAll = useCallback(() => {
    setConfirmState({ isOpen: true, kind: 'clear', target: null });
  }, []);

  const requestLoadSample = useCallback(() => {
    setConfirmState({ isOpen: true, kind: 'sample', target: null });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState({ isOpen: false, kind: null, target: null });
  }, []);

  const handleConfirmAction = useCallback(() => {
    if (confirmState.kind === 'delete' && confirmState.target) {
      const label = confirmState.target.title || 'Transaction';
      deleteTransaction(confirmState.target.id);
      addToast({
        type: 'info',
        title: 'Transaction deleted',
        message: `"${label}" was removed from your ledger.`,
      });
    } else if (confirmState.kind === 'clear') {
      clearAllTransactions();
      addToast({
        type: 'info',
        title: 'Ledger cleared',
        message: 'All saved transactions have been removed.',
      });
    } else if (confirmState.kind === 'sample') {
      const count = loadSampleData(getCurrentYearMonth());
      setSelectedMonth(getCurrentYearMonth());
      handleClearFilters();
      addToast({
        type: 'success',
        title: 'Sample data loaded',
        message: `Loaded ${count} demo transactions across 6 months.`,
      });
    }
    closeConfirm();
  }, [
    confirmState,
    deleteTransaction,
    clearAllTransactions,
    loadSampleData,
    handleClearFilters,
    addToast,
    closeConfirm,
  ]);

  const handleCurrencyChange = useCallback(
    (code) => {
      updateCurrency(code);
      addToast({
        type: 'success',
        title: 'Currency updated',
        message: `Display currency switched to ${code}.`,
      });
    },
    [updateCurrency, addToast]
  );

  const handleExportJson = useCallback(() => {
    exportTransactionsToJson(transactions, settings.currency);
    addToast({
      type: 'success',
      title: 'Export started',
      message: `Exported ${transactions.length} transactions to JSON.`,
    });
  }, [transactions, settings.currency, addToast]);

  const confirmCopy = useMemo(() => {
    if (confirmState.kind === 'delete') {
      const title = confirmState.target?.title || 'this transaction';
      return {
        title: 'Delete Transaction?',
        message: `Are you sure you want to permanently remove "${title}"? Monthly summaries and charts will recalculate immediately.`,
        confirmLabel: 'Delete',
        variant: 'danger',
      };
    }
    if (confirmState.kind === 'clear') {
      return {
        title: 'Clear All Transactions?',
        message: `This will permanently delete all ${transactions.length} stored transactions from localStorage. Your empty ledger will persist across refreshes.`,
        confirmLabel: 'Clear Everything',
        variant: 'danger',
      };
    }
    return {
      title: 'Load Sample Data?',
      message:
        'This will replace your current transactions with a realistic 6-month starter dataset anchored to the current month.',
      confirmLabel: 'Load Sample',
      variant: 'warning',
    };
  }, [confirmState, transactions.length]);

  const sharedFilterProps = {
    searchQuery,
    onSearchChange: setSearchQuery,
    typeFilter,
    onTypeChange: setTypeFilter,
    categoryFilter,
    onCategoryChange: setCategoryFilter,
    sortBy,
    onSortChange: setSortBy,
    onClearFilters: handleClearFilters,
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        summary={summary}
        selectedMonth={selectedMonth}
      />

      <div className="app-main">
        <Header
          activePage={activePage}
          selectedMonth={selectedMonth}
          onSelectMonth={setSelectedMonth}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddTransaction={() => openAddModal()}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <main className="app-content">
          {activePage === 'dashboard' && (
            <DashboardPage
              summary={summary}
              selectedMonth={selectedMonth}
              currency={settings.currency}
              onSelectMonth={setSelectedMonth}
              onEditTransaction={openEditModal}
              onDeleteTransaction={requestDelete}
              onOpenAddModal={openAddModal}
              onNavigate={handleNavigate}
              {...sharedFilterProps}
            />
          )}

          {(activePage === 'transactions' ||
            activePage === 'income' ||
            activePage === 'expenses') && (
            <TransactionsPage
              mode={activePage}
              summary={summary}
              allTransactions={transactions}
              selectedMonth={selectedMonth}
              currency={settings.currency}
              onEditTransaction={openEditModal}
              onDeleteTransaction={requestDelete}
              onOpenAddModal={openAddModal}
              {...sharedFilterProps}
            />
          )}

          {activePage === 'reports' && (
            <ReportsPage
              summary={summary}
              selectedMonth={selectedMonth}
              currency={settings.currency}
              onSelectMonth={setSelectedMonth}
              onOpenAddModal={openAddModal}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              currency={settings.currency}
              onCurrencyChange={handleCurrencyChange}
              transactions={transactions}
              storageBytes={storageBytes}
              onExportJson={handleExportJson}
              onRequestLoadSample={requestLoadSample}
              onRequestClearAll={requestClearAll}
            />
          )}
        </main>

        <Footer />
      </div>

      <TransactionForm
        isOpen={formState.isOpen}
        mode={formState.mode}
        initialTransaction={formState.transaction}
        initialType={formState.initialType}
        selectedMonth={selectedMonth}
        currency={settings.currency}
        onSubmit={handleFormSubmit}
        onClose={closeFormModal}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmCopy.title}
        message={confirmCopy.message}
        confirmLabel={confirmCopy.confirmLabel}
        variant={confirmCopy.variant}
        onConfirm={handleConfirmAction}
        onCancel={closeConfirm}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
