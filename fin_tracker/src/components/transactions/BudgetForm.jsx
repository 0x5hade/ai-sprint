import { useEffect, useState } from "react";

const currentDate = new Date();
const initialValues = () => ({ category_id: "", amount: "", month: String(currentDate.getMonth() + 1), year: String(currentDate.getFullYear()) });

function BudgetForm({ budget, categories, onSubmit, onCancel }) {
  const [form, setForm] = useState(initialValues);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(budget ? { category_id: budget.category_id, amount: String(budget.amount), month: String(budget.month), year: String(budget.year) } : initialValues());
    setError("");
  }, [budget]);

  const handleChange = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const handleSubmit = async (event) => {
    event.preventDefault();
    const amount = Number(form.amount);
    const year = Number(form.year);
    if (!form.category_id) return setError("Choose an expense category.");
    if (!Number.isFinite(amount) || amount <= 0) return setError("Budget amount must be greater than zero.");
    if (!Number.isInteger(year) || year < 2000 || year > 2100) return setError("Enter a valid year between 2000 and 2100.");
    setSaving(true); setError("");
    try { await onSubmit({ ...form, amount, month: Number(form.month), year }); }
    catch (err) { setError(err.message || "Could not save the budget."); setSaving(false); }
  };

  return (
    <form className="card border-0 shadow-sm rounded-3 mb-4" onSubmit={handleSubmit}>
      <div className="card-body">
        <h5 className="fw-bold mb-3">{budget ? "Edit budget" : "Create monthly budget"}</h5>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <div className="row g-3 align-items-end">
          <div className="col-md-4"><label className="form-label" htmlFor="budget-category">Expense category</label><select id="budget-category" name="category_id" className="form-select" value={form.category_id} onChange={handleChange} required><option value="">Choose category...</option>{categories.filter((c) => c.type === "expense").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div className="col-md-2"><label className="form-label" htmlFor="budget-amount">Budget amount</label><input id="budget-amount" name="amount" type="number" min="0.01" step="0.01" className="form-control" value={form.amount} onChange={handleChange} placeholder="0.00" required /></div>
          <div className="col-md-2"><label className="form-label" htmlFor="budget-month">Month</label><select id="budget-month" name="month" className="form-select" value={form.month} onChange={handleChange}>{Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{new Date(2000, i, 1).toLocaleString("en", { month: "long" })}</option>)}</select></div>
          <div className="col-md-2"><label className="form-label" htmlFor="budget-year">Year</label><input id="budget-year" name="year" type="number" min="2000" max="2100" className="form-control" value={form.year} onChange={handleChange} required /></div>
          <div className="col-md-2 d-flex gap-2"><button type="submit" className="btn btn-primary flex-grow-1" disabled={saving}>{saving ? "Saving..." : "Save"}</button><button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={saving}>Cancel</button></div>
        </div>
      </div>
    </form>
  );
}

export default BudgetForm;
