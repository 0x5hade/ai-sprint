import { useEffect, useState } from "react";

function CategoryForm({ category, onSubmit, onCancel }) {
  const [name, setName] = useState(category?.name ?? "");
  const [type, setType] = useState(category?.type ?? "expense");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(category?.name ?? "");
    setType(category?.type ?? "expense");
    setError("");
  }, [category]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return setError("Enter a category name.");
    if (cleanName.length > 100) return setError("Category name must be 100 characters or fewer.");
    setSaving(true);
    setError("");
    try {
      await onSubmit({ name: cleanName, type });
    } catch (err) {
      setError(err.message || "Could not save the category.");
      setSaving(false);
    }
  };

  return (
    <form className="card border-0 shadow-sm rounded-3 mb-4" onSubmit={handleSubmit}>
      <div className="card-body">
        <h5 className="fw-bold mb-3">{category ? "Edit category" : "Add category"}</h5>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <div className="row g-3 align-items-end">
          <div className="col-md-6">
            <label className="form-label" htmlFor="category-name">Category name</label>
            <input id="category-name" className="form-control" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="e.g. Groceries" required />
          </div>
          <div className="col-md-3">
            <label className="form-label" htmlFor="category-type">Type</label>
            <select id="category-type" className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button className="btn btn-primary flex-grow-1" type="submit" disabled={saving}>{saving ? "Saving..." : category ? "Update" : "Save"}</button>
            <button className="btn btn-outline-secondary" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
          </div>
        </div>
      </div>
    </form>
  );
}

export default CategoryForm;
