
import { supabase } from './supabaseClient';

async function requireUserId() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const id = data.session?.user?.id;
  if (!id) throw new Error('You must be signed in.');
  return id;
}

function toError(error) {
  if (!error) return null;
  if (error.code === '23505') {
    return new Error('A budget for this category already exists in this month.');
  }
  if (error.code === '23514') {
    return new Error(error.message);
  }
  if (error.code === '23503') {
    return new Error('Your profile or category was not found. Log out and log in again.');
  }
  return new Error(error.message || 'Something went wrong. Please try again.');
}

const toCents = (value) => Math.round(Number(value) * 100);

/* ------------------------------------------------------------------ */
/* Shared financial logic (the Dashboard can import these too)         */
/* ------------------------------------------------------------------ */

// Progress % = (Spent / Budget) x 100  (computed in cents to avoid float errors)
export function calcBudgetProgress(spent, budget) {
  const budgetCents = toCents(budget);
  if (budgetCents <= 0) return 0;
  return (toCents(spent) * 100) / budgetCents;
}

// Remaining = Budget - Spent  (negative means over budget)
export function calcRemaining(spent, budget) {
  return (toCents(budget) - toCents(spent)) / 100;
}

// Below 80% -> normal | 80% - 99.99% -> approaching | 100%+ -> exceeded
export function getBudgetStatus(progress) {
  if (progress >= 100) return { key: 'exceeded', label: 'Exceeded' };
  if (progress >= 80) return { key: 'approaching', label: 'Approaching limit' };
  return { key: 'normal', label: 'On track' };
}

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

function monthRange(month, year) {
  const pad = (n) => String(n).padStart(2, '0');
  const start = `${year}-${pad(month)}-01`;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  const end = `${nextYear}-${pad(nextMonth)}-01`; // exclusive
  return { start, end };
}

export async function getBudgets(month, year) {
  const { data, error } = await supabase
    .from('budgets')
    .select('id, amount, month, year, category_id, categories(name)')
    .eq('month', month)
    .eq('year', year)
    .order('created_at', { ascending: true });
  if (error) throw toError(error);

  return (data ?? []).map((row) => ({
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? 'Unknown',
    amount: Number(row.amount),
    month: row.month,
    year: row.year,
  }));
}

// Returns { [categoryId]: spentAmount } = expense transactions in that month.
export async function getSpentByCategory(month, year) {
  const { start, end } = monthRange(month, year);
  const { data, error } = await supabase
    .from('transactions')
    .select('category_id, amount')
    .eq('type', 'expense')
    .gte('transaction_date', start)
    .lt('transaction_date', end);
  if (error) throw toError(error);

  const cents = {};
  for (const row of data ?? []) {
    cents[row.category_id] = (cents[row.category_id] ?? 0) + toCents(row.amount);
  }
  const result = {};
  for (const [id, value] of Object.entries(cents)) result[id] = value / 100;
  return result;
}

/* ------------------------------------------------------------------ */
/* Mutations                                                           */
/* ------------------------------------------------------------------ */

export async function createBudget({ categoryId, amount, month, year }) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('budgets')
    .insert({
      user_id: userId,
      category_id: categoryId,
      amount: Number(amount),
      month,
      year,
    })
    .select()
    .single();
  if (error) throw toError(error);
  return data;
}

// Only the amount can be edited (category + month define the budget).
export async function updateBudget(id, { amount }) {
  const { data, error } = await supabase
    .from('budgets')
    .update({ amount: Number(amount) })
    .eq('id', id)
    .select()
    .single();
  if (error) throw toError(error);
  return data;
}

export async function deleteBudget(id) {
  const { error } = await supabase.from('budgets').delete().eq('id', id);
  if (error) throw toError(error);
}
