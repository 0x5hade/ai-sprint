// ONLY use this if src/components/PageHeader.jsx does not exist yet.
export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 className="fw-bold mb-0">{title}</h2>
        {subtitle && <p className="small text-muted mb-0">{subtitle}</p>}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  );
}
