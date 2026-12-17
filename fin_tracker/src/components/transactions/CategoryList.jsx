function CategoryList({ title, type, categories, onEdit, onDelete }) {
  const items = categories.filter((category) => category.type === type);
  return (
    <section className="card border-0 shadow-sm rounded-3 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className={`fw-bold mb-0 ${type === "income" ? "text-success" : "text-danger"}`}>{title}</h5>
          <span className="badge text-bg-light">{items.length}</span>
        </div>
        {items.length === 0 ? <p className="text-muted text-center py-4 mb-0">No {type} categories yet.</p> : (
          <ul className="list-group list-group-flush">
            {items.map((category) => (
              <li key={category.id} className="list-group-item px-0 d-flex align-items-center justify-content-between gap-2">
                <span className="fw-medium">{category.name}</span>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onEdit(category)} aria-label={`Edit ${category.name}`}><i className="bi bi-pencil" /></button>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onDelete(category)} aria-label={`Delete ${category.name}`}><i className="bi bi-trash" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default CategoryList;
