const money = (value) => `EGP ${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function BudgetCard({ budget, spent, onEdit, onDelete }) {
  const amount = Number(budget.amount);
  const progress = amount > 0 ? (spent / amount) * 100 : 0;
  const remaining = amount - spent;
  const exceeded = progress >= 100;
  const approaching = progress >= 80 && !exceeded;
  const status = exceeded ? "Exceeded" : approaching ? "Approaching limit" : "On track";
  const barClass = exceeded ? "bg-danger" : approaching ? "bg-warning" : "bg-success";
  const width = Math.min(progress, 100);

  return (
    <article className="card border-0 shadow-sm rounded-3 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
          <div><h5 className="fw-bold mb-1">{budget.categories?.name ?? "Expense category"}</h5><span className="small text-muted">{new Date(Number(budget.year), Number(budget.month) - 1, 1).toLocaleString("en", { month: "short", year: "numeric" })}</span></div>
          <span className={`badge ${exceeded ? "text-bg-danger" : approaching ? "text-bg-warning" : "text-bg-success"}`}>{status}</span>
        </div>
        <div className="d-flex justify-content-between align-items-baseline mb-2"><span className="fw-semibold">{money(spent)} <span className="text-muted fw-normal">/ {money(amount)}</span></span><strong className={exceeded ? "text-danger" : approaching ? "text-warning" : "text-success"}>{progress.toFixed(1)}%</strong></div>
        <div className="progress" role="progressbar" aria-label={`${budget.categories?.name ?? "Budget"} spending progress`} aria-valuenow={Math.min(progress, 100)} aria-valuemin="0" aria-valuemax="100" style={{ height: "10px" }}><div className={`progress-bar ${barClass}`} style={{ width: `${width}%` }} /></div>
        <div className="d-flex justify-content-between mt-2 small"><span className={remaining < 0 ? "text-danger" : "text-muted"}>{remaining < 0 ? `${money(Math.abs(remaining))} over budget` : `${money(remaining)} remaining`}</span><span className="text-muted">{money(amount)} limit</span></div>
        <div className="d-flex justify-content-end gap-2 mt-3 pt-3 border-top"><button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onEdit(budget)}><i className="bi bi-pencil me-1" />Edit</button><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onDelete(budget)}><i className="bi bi-trash me-1" />Delete</button></div>
      </div>
    </article>
  );
}

export default BudgetCard;
