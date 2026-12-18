// Formats numbers as Egyptian pounds (EGP 5,000.00)
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP',
  }).format(Number(amount) || 0);
}

// Adds up the amounts of all transactions of one type ('income' or 'expense')
function sumByType(transactions, type) {
  return transactions
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function getTotalIncome(transactions) {
  return sumByType(transactions, 'income');
}

export function getTotalExpenses(transactions) {
  return sumByType(transactions, 'expense');
}

// Current Balance = Total Income - Total Expenses
export function getBalance(transactions) {
  return getTotalIncome(transactions) - getTotalExpenses(transactions);
}

// Keeps only the transactions from the current month
export function getThisMonthTransactions(transactions) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  return transactions.filter((t) => {
    const [y, m] = t.transaction_date.split('-');
    return Number(y) === year && Number(m) === month;
  });
}

// Builds the data for the monthly bar chart: one entry per month
// for the last N months, with total expenses and the budget limit.
export function getMonthlyExpenseData(transactions, budgets, monthsCount = 6) {
  const now = new Date();
  const result = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;

    const expenses = transactions
      .filter((t) => {
        const [y, m] = t.transaction_date.split('-');
        return t.type === 'expense' && Number(y) === year && Number(m) === month;
      })
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const limit = budgets
      .filter((b) => Number(b.year) === year && Number(b.month) === month)
      .reduce((sum, b) => sum + Number(b.amount), 0);

    result.push({
      label: d.toLocaleString('en-US', { month: 'short' }),
      expenses,
      limit,
      exceeded: limit > 0 && expenses > limit,
    });
  }

  return result;
}