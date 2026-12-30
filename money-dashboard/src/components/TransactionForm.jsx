import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
} from '../utils/constants.js';
import { validateTransactionInput } from '../utils/calculations.js';
import { getCurrencyMeta, getDefaultDateForMonth } from '../utils/formatters.js';

export default function TransactionForm({
  isOpen,
  mode = 'add',
  initialTransaction = null,
  initialType = 'expense',
  selectedMonth,
  currency,
  onSubmit,
  onClose,
}) {
  const titleInputRef = useRef(null);
  const currencyMeta = getCurrencyMeta(currency);

  const buildInitialState = () => {
    if (mode === 'edit' && initialTransaction) {
      return {
        type: initialTransaction.type,
        title: initialTransaction.title || '',
        amount:
          typeof initialTransaction.amount === 'number'
            ? initialTransaction.amount.toFixed(2)
            : String(initialTransaction.amount || ''),
        category: initialTransaction.category || 'Other',
        date: initialTransaction.date || getDefaultDateForMonth(selectedMonth),
        description: initialTransaction.description || '',
      };
    }

    const type = initialType === 'income' ? 'income' : 'expense';
    const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    return {
      type,
      title: '',
      amount: '',
      category: categories[0],
      date: getDefaultDateForMonth(selectedMonth),
      description: '',
    };
  };

  const [form, setForm] = useState(buildInitialState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState());
      setErrors({});
      setTouched({});
      requestAnimationFrame(() => {
        titleInputRef.current?.focus();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode, initialTransaction, initialType, selectedMonth]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const updateField = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (touched[field]) {
      const check = validateTransactionInput(nextForm);
      setErrors((prev) => ({
        ...prev,
        [field]: check.errors[field] || undefined,
      }));
    }
  };

  const handleTypeChange = (nextType) => {
    if (nextType === form.type) return;
    const nextCategories =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const nextCategory = nextCategories.includes(form.category)
      ? form.category
      : nextCategories[0];
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategory,
    }));
    setErrors((prev) => ({ ...prev, category: undefined }));
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const check = validateTransactionInput(form);
    setErrors((prev) => ({
      ...prev,
      [field]: check.errors[field] || undefined,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const check = validateTransactionInput(form);
    if (!check.valid) {
      setErrors(check.errors);
      setTouched({
        title: true,
        amount: true,
        category: true,
        date: true,
        description: true,
      });
      return;
    }
    onSubmit(check.value);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-form-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="tx-form-title" className="modal-title">
              {mode === 'edit' ? 'Edit Transaction' : 'Add Transaction'}
            </h2>
            <p className="modal-subtitle">
              {mode === 'edit'
                ? 'Update details below. Monthly totals recalculate automatically.'
                : 'Log a new income or expense record into your local ledger.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close transaction modal"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="type-toggle-group" role="group" aria-label="Transaction type">
            <button
              type="button"
              className={`type-toggle-btn income ${form.type === 'income' ? 'active' : ''}`}
              aria-pressed={form.type === 'income'}
              onClick={() => handleTypeChange('income')}
            >
              <ArrowUpRight size={17} strokeWidth={2.5} />
              <span>Income</span>
            </button>
            <button
              type="button"
              className={`type-toggle-btn expense ${form.type === 'expense' ? 'active' : ''}`}
              aria-pressed={form.type === 'expense'}
              onClick={() => handleTypeChange('expense')}
            >
              <ArrowDownRight size={17} strokeWidth={2.5} />
              <span>Expense</span>
            </button>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="tx-title" className="form-label">
                <span>Title</span>
                <span className="form-optional num">
                  {form.title.length}/{MAX_TITLE_LENGTH}
                </span>
              </label>
              <input
                ref={titleInputRef}
                id="tx-title"
                type="text"
                maxLength={MAX_TITLE_LENGTH}
                className={`form-input ${errors.title ? 'invalid' : ''}`}
                placeholder={
                  form.type === 'income'
                    ? 'e.g., Monthly Salary, Freelance Sprint'
                    : 'e.g., Grocery Run, Apartment Rent'
                }
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                onBlur={() => handleBlur('title')}
                aria-invalid={Boolean(errors.title)}
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="tx-amount" className="form-label">
                  Amount ({currencyMeta.code})
                </label>
                <div className="amount-input-wrap">
                  <span className="amount-prefix" aria-hidden="true">
                    {currencyMeta.symbol}
                  </span>
                  <input
                    id="tx-amount"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    className={`form-input num ${errors.amount ? 'invalid' : ''}`}
                    value={form.amount}
                    onChange={(e) => updateField('amount', e.target.value)}
                    onBlur={() => handleBlur('amount')}
                    aria-invalid={Boolean(errors.amount)}
                  />
                </div>
                {errors.amount && <span className="field-error">{errors.amount}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="tx-date" className="form-label">
                  Date
                </label>
                <input
                  id="tx-date"
                  type="date"
                  className={`form-input ${errors.date ? 'invalid' : ''}`}
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  onBlur={() => handleBlur('date')}
                  aria-invalid={Boolean(errors.date)}
                />
                {errors.date && <span className="field-error">{errors.date}</span>}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="tx-category" className="form-label">
                Category
              </label>
              <select
                id="tx-category"
                className={`form-select ${errors.category ? 'invalid' : ''}`}
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                onBlur={() => handleBlur('category')}
                aria-invalid={Boolean(errors.category)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <span className="field-error">{errors.category}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="tx-description" className="form-label">
                <span>
                  Description <span className="form-optional">(optional)</span>
                </span>
                <span className="form-optional num">
                  {form.description.length}/{MAX_DESCRIPTION_LENGTH}
                </span>
              </label>
              <textarea
                id="tx-description"
                maxLength={MAX_DESCRIPTION_LENGTH}
                className={`form-textarea ${errors.description ? 'invalid' : ''}`}
                placeholder="Add notes, invoice number, or context..."
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                onBlur={() => handleBlur('description')}
                aria-invalid={Boolean(errors.description)}
              />
              {errors.description && (
                <span className="field-error">{errors.description}</span>
              )}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {mode === 'edit' ? 'Save Changes' : `Add ${form.type === 'income' ? 'Income' : 'Expense'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
