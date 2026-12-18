// Page title with an optional actions area on the right (for example, an "Add Transaction" button).
function PageHeader({ title, subtitle, children }) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 className="fw-bold mb-0">{title}</h2>
        {subtitle && <p className="small text-muted mb-0">{subtitle}</p>}
      </div>
      {children && <div className="d-flex gap-2">{children}</div>}
    </div>
  );
}

export default PageHeader;