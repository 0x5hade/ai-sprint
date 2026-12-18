
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { getCategories } from '../services/categoryService';
import {
  getBudgets,
  getSpentByCategory,
  createBudget,
  updateBudget,
  deleteBudget,
  calcBudgetProgress,
  calcRemaining,
  getBudgetStatus,
} from '../services/budgetService';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const money = new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' });

// Maps the status key from budgetService to Bootstrap classes.
const STATUS_STYLES = {
  normal: { bar: 'bg-success', text: 'text-success', badge: 'bg-success-subtle text-success-emphasis' },
  approaching: { bar: 'bg-warning', text: 'text-warning', badge: 'bg-warning-subtle text-warning-emphasis' },
  exceeded: { bar: 'bg-danger', text: 'text-danger', badge: 'bg-danger-subtle text-danger-emphasis' },
};

function BudgetFormModal({ budget, categories, monthLabel, saving, error, onSave, onClose }) {
  const isEdit = Boolean(budget);
  const [categoryId, setCategoryId] = useState(budget?.categoryId ?? categories[0]?.id ?? '');
  const [amount, setAmount] = useState(budget ? String(budget.amount) : '');
  const [touched, setTouched] = useState(false);

  let amountError = '';
  if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) {
    amountError = 'Enter a valid amount (up to 2 decimals).';
  } else if (Number(amount) <= 0) {
    amountError = 'Amount must be greater than zero.';
  } else if (Number(amount) > 9999999999.99) {
    amountError = 'Amount is too large.';
  }
  const categoryError = !categoryId ? 'Choose a category.' : '';

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (amountError || categoryError) return;
    onSave({ categoryId, amount: Number(amount) });
  };

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
        <div className="modal-dialog modal-dialog-centered">
          <form className="modal-content border-0 rounded-3" onSubmit={handleSubmit} noValidate>
            <div className="modal-header">
              <h5 className="modal-title fw-bold">{isEdit ? 'Edit budget' : 'New budget'}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <div className="mb-3">
                <label className="form-label">Month</label>
                <input className="form-control" value={monthLabel} disabled readOnly />
              </div>

              <div className="mb-3">
                <label htmlFor="budget-category" className="form-label">Expense category</label>
                {isEdit ? (
                  <input className="form-control" value={budget.categoryName} disabled readOnly />
                ) : (
                  <select
                    id="budget-category"
                    className={`form-select ${touched && categoryError ? 'is-invalid' : ''}`}
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                )}
                {touched && categoryError && <div className="invalid-feedback d-block">{categoryError}</div>}
              </div>

              <div className="mb-1">
                <label htmlFor="budget-amount" className="form-label">Budget amount (EGP)</label>
                <input
                  id="budget-amount"
                  className={`form-control ${touched && amountError ? 'is-invalid' : ''}`}
                  inputMode="decimal"
                  placeholder="e.g. 500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  autoFocus
                />
                {touched && amountError && <div className="invalid-feedback">{amountError}</div>}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add budget'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}

export default function Budgets() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [budgets, setBudgets] = useState([]);
  const [spentMap, setSpentMap] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [formState, setFormState] = useState(null); // { budget: obj | null }
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setPageError('');
    try {
      const [b, s, c] = await Promise.all([
        getBudgets(month, year),
        getSpentByCategory(month, year),
        getCategories(),
      ]);
      if (id !== requestId.current) return; // a newer request replaced this one
      setBudgets(b);
      setSpentMap(s);
      setCategories(c);
    } catch (e) {
      if (id === requestId.current) setPageError(e.message);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    load();
  }, [load]);

  const monthLabel = `${MONTHS[month - 1]} ${year}`;
  const currentYear = now.getFullYear();
  const yearOptions = useMemo(() => {
    const years = new Set([currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2, year]);
    return [...years].sort((a, b) => a - b);
  }, [currentYear, year]);

  const expenseCategories = useMemo(() => categories.filter((c) => c.type === 'expense'), [categories]);

  // Expense categories that don't have a budget yet in the selected month.
  const availableCategories = useMemo(() => {
    const used = new Set(budgets.map((b) => b.categoryId));
    return expenseCategories.filter((c) => !used.has(c.id));
  }, [budgets, expenseCategories]);

  const items = useMemo(
    () =>
      budgets.map((b) => {
        const spent = spentMap[b.categoryId] ?? 0;
        const progress = calcBudgetProgress(spent, b.amount);
        return {
          ...b,
          spent,
          progress,
          remaining: calcRemaining(spent, b.amount),
          status: getBudgetStatus(progress),
        };
      }),
    [budgets, spentMap]
  );

  const totals = useMemo(() => {
    const budgeted = items.reduce((sum, i) => sum + Math.round(i.amount * 100), 0) / 100;
    const spent = items.reduce((sum, i) => sum + Math.round(i.spent * 100), 0) / 100;
    return { budgeted, spent, remaining: calcRemaining(spent, budgeted) };
  }, [items]);

  const exceeded = items.filter((i) => i.status.key === 'exceeded');
  const approaching = items.filter((i) => i.status.key === 'approaching');

  const openCreate = () => {
    setFormError('');
    setFormState({ budget: null });
  };

  const openEdit = (budget) => {
    setFormError('');
    setFormState({ budget });
  };

  const closeForm = () => {
    if (!saving) setFormState(null);
  };

  const handleSave = async ({ categoryId, amount }) => {
    setSaving(true);
    setFormError('');
    try {
      if (formState.budget) {
        await updateBudget(formState.budget.id, { amount });
      } else {
        await createBudget({ categoryId, amount, month, year });
      }
      setFormState(null);
      await load();
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteBudget(toDelete.id);
      setToDelete(null);
      await load();
    } catch (e) {
      setToDelete(null);
      setPageError(e.message);
    } finally {
      setDeleting(false);
    }
  };

  const canCreate = availableCategories.length > 0;

  return (
    <div className="container py-4">
      <PageHeader
        title="Budgets"
        subtitle={`${monthLabel} · expense categories`}
        actions={
          <button type="button" className="btn btn-primary" onClick={openCreate} disabled={!canCreate || loading}>
            <i className="bi bi-plus-lg me-1" />
            New Budget
          </button>
        }
      />

      <div className="row g-2 mb-4">
        <div className="col-7 col-md-3">
          <label htmlFor="budget-month" className="form-label small text-muted mb-1">Month</label>
          <select
            id="budget-month"
            className="form-select"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((name, index) => (
              <option key={name} value={index + 1}>{name}</option>
            ))}
          </select>
        </div>
        <div className="col-5 col-md-2">
          <label htmlFor="budget-year" className="form-label small text-muted mb-1">Year</label>
          <select
            id="budget-year"
            className="form-select"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {pageError && (
        <div className="alert alert-danger d-flex justify-content-between align-items-start" role="alert">
          <span>{pageError}</span>
          <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setPageError('')} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {!pageError && expenseCategories.length === 0 && (
            <div className="alert alert-info" role="alert">
              You need at least one expense category before creating a budget.{' '}
              <Link to="/categories" className="alert-link">Go to Categories</Link>
            </div>
          )}

          {exceeded.length > 0 && (
            <div className="alert alert-danger" role="alert">
              <i className="bi bi-exclamation-octagon-fill me-2" />
              Budget exceeded:{' '}
              {exceeded.map((i) => `${i.categoryName} (${money.format(Math.abs(i.remaining))} over)`).join(', ')}
            </div>
          )}
          {approaching.length > 0 && (
            <div className="alert alert-warning" role="alert">
              <i className="bi bi-exclamation-triangle-fill me-2" />
              Approaching limit: {approaching.map((i) => i.categoryName).join(', ')}
            </div>
          )}

          {items.length > 0 && (
            <div className="row g-3 mb-4">
              {[
                { label: 'Total budgeted', value: totals.budgeted, cls: '' },
                { label: 'Total spent', value: totals.spent, cls: 'text-danger' },
                {
                  label: totals.remaining < 0 ? 'Over budget' : 'Remaining',
                  value: Math.abs(totals.remaining),
                  cls: totals.remaining < 0 ? 'text-danger' : 'text-success',
                },
              ].map((stat) => (
                <div className="col-12 col-md-4" key={stat.label}>
                  <div className="card shadow-sm border-0 rounded-3">
                    <div className="card-body">
                      <h6 className="text-muted mb-1">{stat.label}</h6>
                      <h4 className={`fw-bold mb-0 ${stat.cls}`}>{money.format(stat.value)}</h4>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="row g-3">
            {items.map((item) => {
              const styles = STATUS_STYLES[item.status.key];
              const percent = Math.floor(item.progress);
              return (
                <div className="col-12 col-md-6" key={item.id}>
                  <div className="card shadow-sm border-0 rounded-3 h-100">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <h5 className="fw-bold mb-0">{item.categoryName}</h5>
                        <span className="d-flex align-items-center gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${item.categoryName} budget`}
                          >
                            <i className="bi bi-pencil" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => setToDelete(item)}
                            aria-label={`Delete ${item.categoryName} budget`}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </span>
                      </div>

                      <div className="d-flex justify-content-between small text-muted mb-2">
                        <span>{money.format(item.spent)} / {money.format(item.amount)}</span>
                        <span className={`fw-semibold ${styles.text}`}>{percent}%</span>
                      </div>

                      <div
                        className="progress mb-3"
                        role="progressbar"
                        aria-valuenow={Math.min(percent, 100)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className={`progress-bar ${styles.bar}`}
                          style={{ width: `${Math.min(item.progress, 100)}%` }}
                        />
                      </div>

                      <div className="d-flex justify-content-between align-items-center">
                        <span className={`badge rounded-pill ${styles.badge}`}>{item.status.label}</span>
                        <span className={`small ${item.remaining < 0 ? 'text-danger' : 'text-muted'}`}>
                          {item.remaining < 0
                            ? `${money.format(Math.abs(item.remaining))} over`
                            : `${money.format(item.remaining)} left`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {canCreate && (
              <div className="col-12 col-md-6">
                <button
                  type="button"
                  className="btn btn-outline-primary w-100 h-100 py-4 rounded-3"
                  onClick={openCreate}
                >
                  <i className="bi bi-plus-lg me-1" />
                  Add budget
                </button>
              </div>
            )}
          </div>

          {items.length === 0 && expenseCategories.length > 0 && (
            <p className="small text-muted mt-3">
              No budgets for {monthLabel} yet. Add one to start tracking your spending.
            </p>
          )}
        </>
      )}

      {formState && (
        <BudgetFormModal
          budget={formState.budget}
          categories={availableCategories}
          monthLabel={monthLabel}
          saving={saving}
          error={formError}
          onSave={handleSave}
          onClose={closeForm}
        />
      )}

      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete budget"
        message={
          toDelete ? `Delete the ${toDelete.categoryName} budget for ${monthLabel}? Your transactions are not affected.` : ''
        }
        confirmText="Delete"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setToDelete(null)}
      />
    </div>
  );
}
