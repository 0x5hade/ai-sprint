// Start Imports

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../services/supabaseClient";
import "./analytics.css";
// End Imports

// Start Helpers

const formatMoney = (value) => {
  const number = Number(value || 0);
  const sign = number < 0 ? "-" : "";
  return (
    sign +
    "$" +
    Math.abs(number).toLocaleString("en-US", { maximumFractionDigits: 0 })
  );
};

const formatPercent = (value) => Math.round(value || 0) + "%";

const monthOf = (date) => (date ? String(date).slice(0, 7) : "");

const niceStep = (maxValue) => {
  if (maxValue <= 0) return 1000;
  const rough = maxValue / 4;
  const power = Math.pow(10, Math.floor(Math.log10(rough)));
  const options = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const factor = options.find((option) => option * power >= rough) || 10;
  return factor * power;
};
// End Helpers

// Start Supabase Queries

const TRANSACTION_FIELDS =
  "id, amount, type, description, transaction_date, category_id";

const loadCategories = async () => {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, type")
    .order("name");

  if (error) throw error;
  return data || [];
};

const loadTransactions = async () => {
  const joined = await supabase
    .from("transactions")
    .select(TRANSACTION_FIELDS + ", categories(name)")
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (!joined.error) return joined.data || [];

  const plain = await supabase
    .from("transactions")
    .select(TRANSACTION_FIELDS)
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (plain.error) throw plain.error;
  return plain.data || [];
};

const categoryNameOf = (row, nameById) => {
  const embedded = Array.isArray(row.categories)
    ? row.categories[0]
    : row.categories;
  return embedded?.name || nameById.get(row.category_id) || "Uncategorized";
};
// End Supabase Queries

// Start Sparkline

function Sparkline({ values, color }) {
  if (!values || values.length < 2) return null;

  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;

  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 30 - ((value - min) / range) * 30;
      return x.toFixed(1) + "," + y.toFixed(1);
    })
    .join(" ");

  return (
    <svg
      className="analytics-sparkline"
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
// End Sparkline

// Start Bar Chart

function BarChart({ rows, valueOf, color }) {
  if (rows.length === 0) {
    return <p className="text-muted mb-0">No data in this period.</p>;
  }

  const max = Math.max(...rows.map(valueOf), 0);
  const step = niceStep(max);
  const top = step * 4;
  const ticks = [4, 3, 2, 1, 0].map((n) => n * step);

  return (
    <div className="analytics-chart">
      {/* Start Y Axis */}
      <div className="analytics-chart-y">
        {ticks.map((tick) => (
          <span key={tick}>{formatMoney(tick)}</span>
        ))}
      </div>
      {/* End Y Axis */}

      <div className="analytics-chart-main">
        {/* Start Plot */}
        <div className="analytics-chart-plot">
          <div className="analytics-chart-grid" aria-hidden="true">
            {ticks.map((tick) => (
              <span key={tick} />
            ))}
          </div>

          <div className="analytics-bars">
            {rows.map((row) => (
              <div
                key={row.month}
                className="analytics-bar-slot"
                title={row.month + " · " + formatMoney(valueOf(row))}
              >
                <div
                  className="analytics-bar"
                  style={{
                    height: (valueOf(row) / top) * 100 + "%",
                    background: color,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        {/* End Plot */}

        {/* Start Month Labels */}
        <div className="analytics-bars analytics-chart-labels">
          {rows.map((row, index) => (
            <div
              key={row.month}
              className="analytics-bar-slot analytics-axis-label"
            >
              {index % 3 === 2 && (
                <span className={index % 6 === 5 ? "" : "d-none d-sm-inline"}>
                  {row.month}
                </span>
              )}
            </div>
          ))}
        </div>
        {/* End Month Labels */}
      </div>
    </div>
  );
}
// End Bar Chart

// Start Analytics Page

function Analytics() {
  // Start State

  const [view, setView] = useState("monthly"); // monthly | annual | breakdown
  const [filters, setFilters] = useState({ from: "", to: "", category_id: "" });
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  // End State

  // Start Load Data

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      setWarning("");

      try {
        const rows = await loadTransactions();

        let categoryRows = [];
        let categoryError = "";
        try {
          categoryRows = await loadCategories();
        } catch (err) {
          categoryError = err.message || "categories could not be read";
        }

        if (!active) return;

        const nameById = new Map(
          categoryRows.map((category) => [category.id, category.name]),
        );

        setTransactions(
          rows.map((row) => ({
            ...row,
            categories: { name: categoryNameOf(row, nameById) },
          })),
        );
        setCategories(categoryRows);

        if (categoryError) {
          setWarning(
            "Categories could not be read from Supabase (" +
              categoryError +
              "). The category filter is hidden and unnamed rows show as Uncategorized.",
          );
        }
      } catch (err) {
        if (active) setError(err.message || "Could not load transactions.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [reloadKey]);
  // End Load Data

  // Start Calculations

  const filtered = useMemo(() => {
    return transactions.filter((transaction) => {
      if (
        filters.category_id &&
        transaction.category_id !== filters.category_id
      )
        return false;
      if (filters.from && transaction.transaction_date < filters.from)
        return false;
      if (filters.to && transaction.transaction_date > filters.to) return false;
      return true;
    });
  }, [transactions, filters]);

  const months = useMemo(() => {
    const map = new Map();

    filtered.forEach((transaction) => {
      const month = monthOf(transaction.transaction_date);
      if (!month) return;

      const row = map.get(month) || {
        month,
        income: 0,
        expense: 0,
        byCategory: {},
      };
      const amount = Number(transaction.amount) || 0;
      const categoryName = transaction.categories?.name || "Uncategorized";

      if (transaction.type === "income") {
        row.income += amount;
      } else {
        row.expense += amount;
        row.byCategory[categoryName] =
          (row.byCategory[categoryName] || 0) + amount;
      }

      map.set(month, row);
    });

    return Array.from(map.values()).sort((a, b) =>
      a.month.localeCompare(b.month),
    );
  }, [filtered]);

  const totals = useMemo(() => {
    const income = months.reduce((sum, month) => sum + month.income, 0);
    const expense = months.reduce((sum, month) => sum + month.expense, 0);
    const net = income - expense;
    return {
      income,
      expense,
      net,
      savings: income > 0 ? (net / income) * 100 : 0,
    };
  }, [months]);

  const years = useMemo(() => {
    const map = new Map();

    months.forEach((month) => {
      const year = month.month.slice(0, 4);
      const row = map.get(year) || { month: year, income: 0, expense: 0 };
      row.income += month.income;
      row.expense += month.expense;
      map.set(year, row);
    });

    return Array.from(map.values());
  }, [months]);

  const byCategory = useMemo(() => {
    const map = new Map();

    months.forEach((month) => {
      Object.entries(month.byCategory).forEach(([name, amount]) => {
        map.set(name, (map.get(name) || 0) + amount);
      });
    });

    return Array.from(map.entries())
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [months]);

  const chartRows = view === "annual" ? years : months;

  const lastMonths = months.slice(-12);
  const sparkIncome = lastMonths.map((month) => month.income);
  const sparkExpense = lastMonths.map((month) => month.expense);
  const sparkNet = lastMonths.map((month) => month.income - month.expense);
  const sparkSavings = lastMonths
    .filter((month) => month.income > 0)
    .map((month) => ((month.income - month.expense) / month.income) * 100);

  const hasFilters = Boolean(filters.from || filters.to || filters.category_id);
  const clearFilters = () => setFilters({ from: "", to: "", category_id: "" });
  const reload = () => setReloadKey((key) => key + 1);
  // End Calculations

  // Start Render

  return (
    <main className="container py-4">
      {/* Start Header */}
      <div className="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-4">
        <h1 className="h4 mb-0">Analytics</h1>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={reload}
          disabled={loading}
        >
          <i className="fa-solid fa-arrows-rotate me-2"></i>Refresh
        </button>
      </div>
      {/* End Header */}

      {/* Start Loading */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted small mt-3 mb-0">Loading transactions...</p>
        </div>
      )}
      {/* End Loading */}

      {/* Start Error */}
      {!loading && error && (
        <div className="alert alert-danger" role="alert">
          <p className="fw-semibold mb-1">Could not load your transactions.</p>
          <p className="small mb-3">{error}</p>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={reload}
          >
            Try again
          </button>
        </div>
      )}
      {/* End Error */}

      {/* Start Empty */}
      {!loading && !error && transactions.length === 0 && (
        <div className="card shadow-sm border-0 rounded-3">
          <div className="card-body text-center py-5">
            <p className="h6 mb-1">No transactions yet</p>
            <p className="text-muted small mb-3">
              Add a transaction on the Transactions page and the numbers here
              will fill in.
            </p>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={reload}
            >
              Refresh
            </button>
          </div>
        </div>
      )}
      {/* End Empty */}

      {/* Start Page Body */}
      {!loading && !error && transactions.length > 0 && (
        <>
          {/* Start Warning */}
          {warning && (
            <div className="alert alert-warning small" role="alert">
              {warning}
            </div>
          )}
          {/* End Warning */}

          {/* Start Filters */}
          <div className="card shadow-sm border-0 rounded-3 mb-4">
            <div className="card-body">
              <div className="row g-3">
                <div className="col-6 col-lg-3">
                  <label
                    className="form-label small text-muted"
                    htmlFor="analytics-from"
                  >
                    Start
                  </label>
                  <input
                    id="analytics-from"
                    type="date"
                    className="form-control"
                    value={filters.from}
                    onChange={(event) =>
                      setFilters({ ...filters, from: event.target.value })
                    }
                  />
                </div>
                <div className="col-6 col-lg-3">
                  <label
                    className="form-label small text-muted"
                    htmlFor="analytics-to"
                  >
                    End
                  </label>
                  <input
                    id="analytics-to"
                    type="date"
                    className="form-control"
                    value={filters.to}
                    onChange={(event) =>
                      setFilters({ ...filters, to: event.target.value })
                    }
                  />
                </div>
                {categories.length > 0 && (
                  <div className="col-12 col-lg-4">
                    <label
                      className="form-label small text-muted"
                      htmlFor="analytics-category"
                    >
                      Category
                    </label>
                    <select
                      id="analytics-category"
                      className="form-select"
                      value={filters.category_id}
                      onChange={(event) =>
                        setFilters({
                          ...filters,
                          category_id: event.target.value,
                        })
                      }
                    >
                      <option value="">All Categories</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* End Filters */}

          {/* Start Tabs */}
          <ul className="nav nav-tabs mb-4">
            {[
              ["monthly", "Monthly"],
              ["annual", "Annual"],
              ["breakdown", "Breakdown"],
            ].map(([key, label]) => (
              <li className="nav-item" key={key}>
                <button
                  type="button"
                  className={"nav-link" + (view === key ? " active" : "")}
                  onClick={() => setView(key)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
          {/* End Tabs */}

          {/* Start No Results */}
          {hasFilters && months.length === 0 && (
            <div className="alert alert-light border d-flex flex-wrap align-items-center justify-content-between gap-2">
              <span className="small">
                No transactions match these filters.
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            </div>
          )}
          {/* End No Results */}

          {/* Start Cards */}
          <div className="row g-3 mb-4">
            {/* Start Income Card */}
            <div className="col-12 col-md-6 col-xl-3">
              <div className="card shadow-sm border-0 rounded-3 h-100">
                <div className="card-body pb-2">
                  <p className="text-muted small mb-1">Income</p>
                  <p className="h4 mb-0 text-success">
                    {formatMoney(totals.income)}
                  </p>
                  <Sparkline values={sparkIncome} color="#16a34a" />
                </div>
              </div>
            </div>
            {/* End Income Card */}

            {/* Start Expense Card */}
            <div className="col-12 col-md-6 col-xl-3">
              <div className="card shadow-sm border-0 rounded-3 h-100">
                <div className="card-body pb-2">
                  <p className="text-muted small mb-1">Expense</p>
                  <p className="h4 mb-0 text-danger">
                    {formatMoney(totals.expense)}
                  </p>
                  <Sparkline values={sparkExpense} color="#dc2626" />
                </div>
              </div>
            </div>
            {/* End Expense Card */}

            {/* Start Net Card */}
            <div className="col-12 col-md-6 col-xl-3">
              <div className="card shadow-sm border-0 rounded-3 h-100">
                <div className="card-body pb-2">
                  <p className="text-muted small mb-1">Net</p>
                  <p className="h4 mb-0 text-primary">
                    {formatMoney(totals.net)}
                  </p>
                  <Sparkline values={sparkNet} color="#0ea5e9" />
                </div>
              </div>
            </div>
            {/* End Net Card */}

            {/* Start Savings Rate Card */}
            <div className="col-12 col-md-6 col-xl-3">
              <div className="card shadow-sm border-0 rounded-3 h-100">
                <div className="card-body pb-2">
                  <p className="text-muted small mb-1">
                    Savings rate{" "}
                    <span
                      className="analytics-info"
                      title="نسبة التوفير = الصافي ÷ الدخل"
                    >
                      ⓘ
                    </span>
                  </p>
                  <p className="h4 mb-0 text-primary">
                    {formatPercent(totals.savings)}
                  </p>
                  <Sparkline values={sparkSavings} color="#0ea5e9" />
                </div>
              </div>
            </div>
            {/* End Savings Rate Card */}
          </div>
          {/* End Cards */}

          {/* Start Charts */}
          {view === "breakdown" ? (
            // Start Breakdown
            <div className="card shadow-sm border-0 rounded-3">
              <div className="card-body">
                <h2 className="h6 mb-3">Expenses by category</h2>
                {byCategory.length === 0 && (
                  <p className="text-muted mb-0">No expenses in this period.</p>
                )}
                {byCategory.map((item) => (
                  <div className="mb-3" key={item.name}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span>{item.name}</span>
                      <span className="text-muted">
                        {formatMoney(item.amount)}
                      </span>
                    </div>
                    <div className="progress analytics-progress">
                      <div
                        className="progress-bar bg-danger"
                        style={{
                          width:
                            (item.amount / byCategory[0].amount) * 100 + "%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // End Breakdown
            <>
              {/* Start Income Chart */}
              <div className="card shadow-sm border-0 rounded-3 mb-4">
                <div className="card-body">
                  <h2 className="h6 mb-3">
                    {view === "annual" ? "Yearly" : "Monthly"} total income
                  </h2>
                  <BarChart
                    rows={chartRows}
                    valueOf={(row) => row.income}
                    color="#16a34a"
                  />
                </div>
              </div>
              {/* End Income Chart */}

              {/* Start Expense Chart */}
              <div className="card shadow-sm border-0 rounded-3">
                <div className="card-body">
                  <h2 className="h6 mb-3">
                    {view === "annual" ? "Yearly" : "Monthly"} total expenses
                  </h2>
                  <BarChart
                    rows={chartRows}
                    valueOf={(row) => row.expense}
                    color="#dc2626"
                  />
                </div>
              </div>
              {/* End Expense Chart */}
            </>
          )}
          {/* End Charts */}
        </>
      )}
      {/* End Page Body */}
    </main>
  );
}

export default Analytics;
// End Analytics Page
