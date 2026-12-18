

import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../components/Dashboard/PageHeader';
import LoadingSpinner from '../components/Dashboard/LoadingSpinner';
import ConfirmModal from '../components/Dashboard/ConfirmModal';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  seedDefaultCategories,
} from '../services/categoryService';

const SECTIONS = [
  { type: 'income', title: 'Income categories', textClass: 'text-success' },
  { type: 'expense', title: 'Expense categories', textClass: 'text-danger' },
];

function CategoryFormModal({ category, saving, error, onSave, onClose }) {
  const isEdit = Boolean(category);
  const [name, setName] = useState(category?.name ?? '');
  const [type, setType] = useState(category?.type ?? 'expense');
  const [touched, setTouched] = useState(false);

  const trimmed = name.trim();
  let nameError = '';
  if (trimmed.length === 0) nameError = 'Name is required.';
  else if (trimmed.length > 100) nameError = 'Name must be 100 characters or fewer.';

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (nameError) return;
    onSave({ name: trimmed, type });
  };

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
        <div className="modal-dialog modal-dialog-centered">
          <form className="modal-content border-0 rounded-3" onSubmit={handleSubmit} noValidate>
            <div className="modal-header">
              <h5 className="modal-title fw-bold">
                {isEdit ? 'Edit category' : 'New category'}
              </h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <div className="mb-3">
                <label htmlFor="category-name" className="form-label">Name</label>
                <input
                  id="category-name"
                  className={`form-control ${touched && nameError ? 'is-invalid' : ''}`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  placeholder="e.g. Groceries"
                  autoFocus
                />
                {touched && nameError && <div className="invalid-feedback">{nameError}</div>}
              </div>

              <div className="mb-1">
                <label htmlFor="category-type" className="form-label">Type</label>
                <select
                  id="category-type"
                  className="form-select"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  disabled={isEdit}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
                {isEdit && (
                  <div className="small text-muted mt-1">
                    The type can&apos;t be changed after the category is created.
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add category'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [formState, setFormState] = useState(null); // { category: obj | null }
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(async () => {
    try {
      setPageError('');
      setCategories(await getCategories());
    } catch (e) {
      setPageError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setFormError('');
    setFormState({ category: null });
  };

  const openEdit = (category) => {
    setFormError('');
    setFormState({ category });
  };

  const closeForm = () => {
    if (!saving) setFormState(null);
  };

  const handleSave = async (values) => {
    setSaving(true);
    setFormError('');
    try {
      if (formState.category) {
        await updateCategory(formState.category.id, { name: values.name });
      } else {
        await createCategory(values);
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
      await deleteCategory(toDelete.id);
      setToDelete(null);
      await load();
    } catch (e) {
      setToDelete(null);
      setPageError(e.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDefaultCategories();
      await load();
    } catch (e) {
      setPageError(e.message);
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-4">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <PageHeader
        title="Categories"
        subtitle="Income and expense types"
        actions={
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <i className="bi bi-plus-lg me-1" />
            New
          </button>
        }
      />

      {pageError && (
        <div className="alert alert-danger d-flex justify-content-between align-items-start" role="alert">
          <span>{pageError}</span>
          <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setPageError('')} />
        </div>
      )}

      {categories.length === 0 && !pageError && (
        <div className="card shadow-sm border-0 rounded-3 mb-4">
          <div className="card-body text-center py-5">
            <i className="bi bi-tags fs-1 text-muted" />
            <h5 className="fw-bold mt-2">No categories yet</h5>
            <p className="small text-muted">
              Create your own, or start with the default income and expense categories.
            </p>
            <button type="button" className="btn btn-primary me-2" onClick={openCreate}>
              Create category
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleSeed}
              disabled={seeding}
            >
              {seeding ? 'Adding...' : 'Add default categories'}
            </button>
          </div>
        </div>
      )}

      <div className="row g-4">
        {SECTIONS.map((section) => {
          const items = categories.filter((c) => c.type === section.type);
          return (
            <div className="col-12 col-lg-6" key={section.type}>
              <div className="card shadow-sm border-0 rounded-3 h-100">
                <div className="card-body">
                  <h5 className={`fw-bold ${section.textClass}`}>{section.title}</h5>
                  {items.length === 0 ? (
                    <p className="small text-muted mb-0">No {section.type} categories yet.</p>
                  ) : (
                    <ul className="list-group list-group-flush">
                      {items.map((category) => (
                        <li
                          key={category.id}
                          className="list-group-item d-flex justify-content-between align-items-center px-0"
                        >
                          <span>
                            <i className={`bi bi-circle-fill small me-2 ${section.textClass}`} />
                            {category.name}
                          </span>
                          <span className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => openEdit(category)}
                              aria-label={`Edit ${category.name}`}
                            >
                              <i className="bi bi-pencil me-1" />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => setToDelete(category)}
                              aria-label={`Delete ${category.name}`}
                            >
                              <i className="bi bi-trash me-1" />
                              Delete
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {formState && (
        <CategoryFormModal
          category={formState.category}
          saving={saving}
          error={formError}
          onSave={handleSave}
          onClose={closeForm}
        />
      )}

      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete category"
        message={
          toDelete
            ? `Delete "${toDelete.name}"? Any budgets set for this category will be deleted too. Categories that are used by transactions can't be deleted.`
            : ''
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
