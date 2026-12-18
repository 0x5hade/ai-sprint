import { formatCurrency } from '../../utils/financeUtils';

function StatCard({ title, value, icon, variant = 'primary' }) {
  return (
    <div className="card shadow-sm border-0 rounded-3 h-100">
      <div className="card-body d-flex justify-content-between align-items-center gap-3">
        <div>
          <div className="small text-muted mb-1">{title}</div>
          <div className={`fs-4 fw-semibold text-${variant}`}>
            {formatCurrency(value)}
          </div>
        </div>

        {icon && (
          <div className={`bg-${variant}-subtle text-${variant}-emphasis rounded-3 px-3 py-2`}>
            <i className={`bi ${icon} fs-5`}></i>
          </div>
        )}
      </div>
    </div>
  );
}

export default StatCard;