import { useCallback, useEffect, useMemo, useState } from "react";
import BudgetCard from "../components/budgets/BudgetCard";
import BudgetForm from "../components/budgets/BudgetForm";
import { addBudget, deleteBudget, getBudgets, getMonthlyExpenseTotals, updateBudget } from "../services/budgetService";
import { getCategories } from "../services/categoryService";

const today = new Date();
const monthNames = Array.from({ length: 12 }, (_, index) => new Date(2000, index, 1).toLocaleString("en", { month: "long" }));

function Budgets() {
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [spentByCategory, setSpentByCategory] = useState({});
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    const [budgetRows, totals] = await Promise.all([getBudgets({ month, year }), getMonthlyExpenseTotals({ month, year })]);
    setBudgets(budgetRows);
    setSpentByCategory(totals);
  }, [month, year]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getCategories(), getBudgets({ month, year }), getMonthlyExpenseTotals({ month, year })])
      .then(([categoryRows, budgetRows, totals]) => {
        if (!active) return;
        setCategories(categoryRows);
        setBudgets(budgetRows);
        setSpentByCategory(totals);
        setError("");
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [month, year]);

  const summary = useMemo(() => budgets.reduce((result, budget) => {
    const spent = Number(spentByCategory[budget.category_id] ?? 0);
    result.planned += Number(budget.amount);
    result.spent += spent;
    return result;
  }, { planned: 0, spent: 0 }), [budgets, spentByCategory]);

  const closeForm = () => { setShowForm(false); setEditing(null); };
  const handleSave = async (values) => {
    const duplicate = budgets.some((item) => item.category_id === values.category_id && item.id !== editing?.id);
    if (Number(values.month) === month && Number(values.year) === year && duplicate) throw new Error("A budget already exists for this category in the selected month.");
    if (editing) await updateBudget(editing.id, values);
    else await addBudget(values);
    closeForm();
    setNotice(editing ? "Budget updated successfully." : "Budget created successfully.");
    setError("");
    if (Number(values.month) !== month || Number(values.year) !== year) {
      setMonth(Number(values.month)); setYear(Number(values.year));
    } else await refresh();
  };

  const handleDelete = async (budget) => {
    if (!window.confirm(`Delete the ${budget.categories?.name ?? "category"} budget for ${monthNames[budget.month - 1]} ${budget.year}?`)) return;
    try {
      await deleteBudget(budget.id);
      setNotice("Budget deleted successfully.");
      await refresh();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div><h2 className="fw-bold mb-1">Budgets</h2><p className="text-muted mb-0">Set monthly limits and keep your spending on track.</p></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}><i className="bi bi-plus-lg me-2" />New Budget</button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {notice && <div className="alert alert-success alert-dismissible">{notice}<button type="button" className="btn-close" onClick={() => setNotice("")} aria-label="Close" /></div>}
      <div className="card border-0 shadow-sm rounded-3 mb-4"><div className="card-body"><div className="row g-3 align-items-end"><div className="col-sm-6 col-md-3"><label className="form-label" htmlFor="budgets-month">Month</label><select id="budgets-month" className="form-select" value={month} onChange={(e) => setMonth(Number(e.target.value))}>{monthNames.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}</select></div><div className="col-sm-6 col-md-3"><label className="form-label" htmlFor="budgets-year">Year</label><select id="budgets-year" className="form-select" value={year} onChange={(e) => setYear(Number(e.target.value))}>{Array.from({ length: 9 }, (_, i) => today.getFullYear() - 3 + i).map((value) => <option key={value} value={value}>{value}</option>)}</select></div><div className="col-md-6"><div className="d-flex justify-content-md-end gap-4"><div><div className="small text-muted">Planned</div><strong>{`EGP ${summary.planned.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</strong></div><div><div className="small text-muted">Spent</div><strong className="text-danger">{`EGP ${summary.spent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</strong></div></div></div></div></div></div>
      {(showForm || editing) && <BudgetForm key={editing?.id ?? "new-budget"} budget={editing} categories={categories} onSubmit={handleSave} onCancel={closeForm} />}
      {loading ? <div className="text-center py-5"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div></div> : budgets.length === 0 ? <div className="card border-0 shadow-sm rounded-3"><div className="card-body text-center py-5"><i className="bi bi-wallet2 display-5 text-muted" /><h5 className="fw-bold mt-3">No budgets for this month</h5><p className="text-muted mb-3">Create a budget for one of your expense categories.</p><button className="btn btn-primary" onClick={() => setShowForm(true)}>Create your first budget</button></div></div> : (
        <div className="row g-4">{budgets.map((budget) => <div className="col-md-6 col-xl-4" key={budget.id}><BudgetCard budget={budget} spent={Number(spentByCategory[budget.category_id] ?? 0)} onEdit={(item) => { setEditing(item); setShowForm(false); }} onDelete={handleDelete} /></div>)}</div>
      )}
      <div className="row g-3 mt-3"><div className="col-md-4"><div className="card border-0 shadow-sm rounded-3 h-100"><div className="card-body"><span className="badge text-bg-success mb-2">Below 80%</span><h6 className="fw-bold">Normal</h6><p className="small text-muted mb-0">Spending is on track.</p></div></div></div><div className="col-md-4"><div className="card border-0 shadow-sm rounded-3 h-100"><div className="card-body"><span className="badge text-bg-warning mb-2">80% – 99.99%</span><h6 className="fw-bold">Approaching limit</h6><p className="small text-muted mb-0">Your spending is close to the budget limit.</p></div></div></div><div className="col-md-4"><div className="card border-0 shadow-sm rounded-3 h-100"><div className="card-body"><span className="badge text-bg-danger mb-2">100% or more</span><h6 className="fw-bold">Budget exceeded</h6><p className="small text-muted mb-0">Spending has reached or passed the limit.</p></div></div></div></div>
    </div>
  );
}

export default Budgets;
