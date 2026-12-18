import { useEffect, useState } from 'react';
import StatCard from '../components/Dashboard/StatCard';
import LoadingSpinner from '../components/Dashboard/LoadingSpinner';
import {
  MonthlySummary,
  MonthlyExpensesChart,
  RecentTransactions,
} from '../components/Dashboard/DashboardWidgets';
import { fetchDashboardData } from '../services/dashboardService';
import {
  getTotalIncome,
  getTotalExpenses,
  getBalance,
  getThisMonthTransactions,
  getMonthlyExpenseData,
} from '../utils/financeUtils';

function Dashboard() {
  const [status, setStatus] = useState('loading');
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetchDashboardData()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setStatus('ready');
      })
      .catch((err) => {
        console.error('Dashboard load failed:', err);
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'loading') {
    return (
      <div className="container py-4">
        <LoadingSpinner />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="container py-4">
        <div className="alert alert-danger">
          We couldn't load your dashboard. Check your connection and refresh the page.
        </div>
      </div>
    );
  }

  if (!data.signedIn) {
    return (
      <div className="container py-4">
        <h2 className="fw-bold mb-1">Welcome</h2>
        <p className="text-muted">Log in to see your financial overview.</p>
      </div>
    );
  }

  const { transactions, budgets, fullName } = data;
  const firstName = fullName.split(' ')[0];

  const monthTransactions = getThisMonthTransactions(transactions);

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">
          {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
        </h2>
        <p className="text-muted mb-0">Here's your financial overview.</p>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-4">
          <StatCard title="Current Balance" value={getBalance(transactions)} icon="bi-wallet2" variant="primary" />
        </div>
        <div className="col-12 col-lg-4">
          <StatCard title="Total Income" value={getTotalIncome(transactions)} icon="bi-arrow-up-circle" variant="success" />
        </div>
        <div className="col-12 col-lg-4">
          <StatCard title="Total Expenses" value={getTotalExpenses(transactions)} icon="bi-arrow-down-circle" variant="danger" />
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-12 col-lg-4">
          <MonthlySummary
            income={getTotalIncome(monthTransactions)}
            expenses={getTotalExpenses(monthTransactions)}
          />
        </div>
        <div className="col-12 col-lg-8">
          <RecentTransactions transactions={transactions} />
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-12">
          <MonthlyExpensesChart data={getMonthlyExpenseData(transactions, budgets, 6)} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;