import { useCallback, useEffect, useState } from "react";
import CategoryForm from "../components/categories/CategoryForm";
import CategoryList from "../components/categories/CategoryList";
import { addCategory, deleteCategory, getCategories, updateCategory } from "../services/categoryService";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    const rows = await getCategories();
    setCategories(rows);
  }, []);

  useEffect(() => {
    refresh().catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [refresh]);

  const closeForm = () => { setShowForm(false); setEditing(null); };

  const handleSave = async (values) => {
    const duplicate = categories.some((item) => item.name.trim().toLowerCase() === values.name.toLowerCase() && item.type === values.type && item.id !== editing?.id);
    if (duplicate) throw new Error("A category with this name and type already exists.");
    if (editing) await updateCategory(editing.id, values);
    else await addCategory(values);
    closeForm();
    setNotice(editing ? "Category updated successfully." : "Category added successfully.");
    await refresh();
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete the category “${category.name}”? Categories used by transactions or budgets may be protected by database relationships.`)) return;
    setError("");
    setNotice("");
    try {
      await deleteCategory(category.id);
      setNotice("Category deleted successfully.");
      await refresh();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div><h2 className="fw-bold mb-1">Categories</h2><p className="text-muted mb-0">Organize your income and expenses.</p></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}><i className="bi bi-plus-lg me-2" />New Category</button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {notice && <div className="alert alert-success alert-dismissible">{notice}<button type="button" className="btn-close" onClick={() => setNotice("")} aria-label="Close" /></div>}
      {(showForm || editing) && <CategoryForm key={editing?.id ?? "new-category"} category={editing} onSubmit={handleSave} onCancel={closeForm} />}
      {loading ? <div className="text-center py-5"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div></div> : (
        <div className="row g-4">
          <div className="col-lg-6"><CategoryList title="Income categories" type="income" categories={categories} onEdit={(item) => { setEditing(item); setShowForm(false); }} onDelete={handleDelete} /></div>
          <div className="col-lg-6"><CategoryList title="Expense categories" type="expense" categories={categories} onEdit={(item) => { setEditing(item); setShowForm(false); }} onDelete={handleDelete} /></div>
        </div>
      )}
    </div>
  );
}

export default Categories;
