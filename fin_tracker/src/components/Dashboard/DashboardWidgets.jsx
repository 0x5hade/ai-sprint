import {
  ComposedChart,
  Bar,
  Line,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '../../utils/financeUtils';

// ---------- Shared card wrapper for the three widgets below ----------

function WidgetCard({ title, subtitle, children }) {
  return (
    <div className="card shadow-sm border-0 rounded-3 h-100">
      <div className="card-body">
        <h5 className={`fw-bold ${subtitle ? 'mb-1' : 'mb-3'}`}>{title}</h5>
        {subtitle && <p className="small text-muted mb-3">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}

// ---------- This Month (income, expenses, net, progress bar) ----------

export function MonthlySummary({ income, expenses }) {
  const net = income - expenses;
  const spentPercent = income > 0 ? Math.min((expenses / income) * 100, 100) : 0;
  const monthLabel = new Date().toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <WidgetCard title="This Month" subtitle={monthLabel}>
      <div className="d-flex justify-content-between mb-2">
        <span className="text-muted">Income</span>
        <span className="fw-semibold text-success">{formatCurrency(income)}</span>
      </div>
      <div className="d-flex justify-content-between mb-2">
        <span className="text-muted">Expenses</span>
        <span className="fw-semibold text-danger">{formatCurrency(expenses)}</span>
      </div>
      <div className="d-flex justify-content-between border-top pt-2 mb-3">
        <span className="text-muted">Net</span>
        <span className="fw-bold">{formatCurrency(net)}</span>
      </div>

      <div className="small text-muted mb-1">
        {Math.round(spentPercent)}% of income spent
      </div>
      <div className="progress" style={{ height: '8px' }}>
        <div
          className="progress-bar bg-primary"
          style={{ width: `${spentPercent}%` }}
        ></div>
      </div>
    </WidgetCard>
  );
}

// ---------- Monthly Expenses bar chart with budget limit line ----------

export function MonthlyExpensesChart({ data }) {
  // A limit of 0 means "no budget set", so we hide the line for that month
  const chartData = data.map((d) => ({
    ...d,
    limit: d.limit > 0 ? d.limit : null,
  }));
  const lastIndex = chartData.length - 1;

  const barColor = (entry, index) => {
    if (entry.exceeded) return '#E58A8A';
    return index === lastIndex ? '#2563EB' : '#A9C0F5';
  };

  return (
    <WidgetCard
      title="Monthly Expenses"
      subtitle="Last 6 months compared with your budget limit"
    >
      <div className="d-flex flex-wrap gap-3 small text-muted mb-3">
        <span><i className="bi bi-circle-fill me-1" style={{ color: '#2563EB' }}></i>This month</span>
        <span><i className="bi bi-circle-fill me-1" style={{ color: '#A9C0F5' }}></i>Earlier months</span>
        <span><i className="bi bi-circle-fill me-1" style={{ color: '#E58A8A' }}></i>Over limit</span>
        <span><i className="bi bi-dash-lg me-1" style={{ color: '#D9A04A' }}></i>Limit</span>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={chartData} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke="#EEF1F5" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#6B7280', fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            tick={{ fill: '#6B7280', fontSize: 12 }}
            tickFormatter={(v) => v.toLocaleString()}
          />
          <Tooltip
            cursor={false}
            formatter={(value, name) => [formatCurrency(value), name]}
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #E5E7EB',
              boxShadow: 'none',
              fontSize: 13,
            }}
          />
          <Bar
            dataKey="expenses"
            name="Expenses"
            radius={[8, 8, 8, 8]}
            maxBarSize={34}
            background={{ fill: '#F3F5F9', radius: 8 }}
          >
            {chartData.map((entry, index) => (
              <Cell key={index} fill={barColor(entry, index)} />
            ))}
          </Bar>
          <Line
            dataKey="limit"
            name="Limit"
            stroke="#D9A04A"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={{ r: 3, strokeWidth: 0, fill: '#D9A04A' }}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </WidgetCard>
  );
}
// ---------- Recent Activity list ----------

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function RecentTransactions({ transactions }) {
  const recent = [...transactions]
    .sort(
      (a, b) =>
        b.transaction_date.localeCompare(a.transaction_date) ||
        b.created_at.localeCompare(a.created_at)
    )
    .slice(0, 5);

  return (
    <WidgetCard title="Recent Activity">
      {recent.length === 0 ? (
        <p className="text-muted mb-0">
          No transactions yet. Add your first one to see it here.
        </p>
      ) : (
        <ul className="list-group list-group-flush">
          {recent.map((t) => {
            const isIncome = t.type === 'income';
            const color = isIncome ? 'success' : 'danger';

            return (
              <li key={t.id} className="list-group-item d-flex align-items-center px-0">
                <div className={`bg-${color} bg-opacity-10 text-${color} rounded-3 p-2 me-3`}>
                  <i className={`bi ${isIncome ? 'bi-arrow-up-right' : 'bi-arrow-down-right'} fs-5`}></i>
                </div>

                <div className="flex-grow-1">
                  <div className="fw-semibold">{t.description}</div>
                  <div className="small text-muted">
                    {t.categories?.name} · {formatDate(t.transaction_date)} · {formatTime(t.created_at)}
                  </div>
                </div>

                <div className={`fw-bold text-${color}`}>
                  {isIncome ? '+' : '-'}{formatCurrency(t.amount)}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}