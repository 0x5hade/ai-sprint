import { supabase } from "./supabaseClient";

async function getCurrentUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error("You must be logged in to manage budgets.");
  return data.user.id;
}

export async function getBudgets({ month, year }) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("budgets")
    .select("id, user_id, category_id, amount, month, year, created_at, categories(id, name, type)")
    .eq("user_id", userId)
    .eq("month", month)
    .eq("year", year)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getMonthlyExpenseTotals({ month, year }) {
  const userId = await getCurrentUserId();
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const nextMonth = Number(month) === 12 ? 1 : Number(month) + 1;
  const nextYear = Number(month) === 12 ? Number(year) + 1 : Number(year);
  const endDate = `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`;
  const { data, error } = await supabase
    .from("transactions")
    .select("category_id, amount")
    .eq("user_id", userId)
    .eq("type", "expense")
    .gte("transaction_date", startDate)
    .lt("transaction_date", endDate);
  if (error) throw error;

  return (data ?? []).reduce((totals, transaction) => {
    const key = transaction.category_id;
    totals[key] = (totals[key] ?? 0) + Number(transaction.amount);
    return totals;
  }, {});
}

export async function addBudget(values) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("budgets")
    .insert({
      user_id: userId,
      category_id: values.category_id,
      amount: Number(values.amount),
      month: Number(values.month),
      year: Number(values.year),
    })
    .select("id")
    .single();
  if (error) throw error;
  return data;
}

export async function updateBudget(id, values) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("budgets")
    .update({
      category_id: values.category_id,
      amount: Number(values.amount),
      month: Number(values.month),
      year: Number(values.year),
    })
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Budget not found or you do not have permission to edit it.");
}

export async function deleteBudget(id) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Budget not found or you do not have permission to delete it.");
}
