import { supabase } from "./supabaseClient";

async function getCurrentUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error("You must be logged in to manage categories.");
  return data.user.id;
}

export async function getCategories() {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("categories")
    .select("id, user_id, name, type, created_at")
    .eq("user_id", userId)
    .order("type", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addCategory(values) {
  const userId = await getCurrentUserId();
  const payload = {
    user_id: userId,
    name: values.name.trim(),
    type: values.type,
  };
  const { data, error } = await supabase
    .from("categories")
    .insert(payload)
    .select("id, user_id, name, type, created_at")
    .single();
  if (error) throw error;
  return data;
}

export async function updateCategory(id, values) {
  const userId = await getCurrentUserId();
  const { data: currentCategory, error: currentError } = await supabase
    .from("categories")
    .select("type")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (currentError) throw currentError;
  if (!currentCategory) throw new Error("Category not found.");

  if (currentCategory.type !== values.type) {
    const { data: linkedTransactions, error: transactionError } = await supabase
      .from("transactions")
      .select("id")
      .eq("category_id", id)
      .eq("user_id", userId)
      .limit(1);
    if (transactionError) throw transactionError;
    if (linkedTransactions?.length) {
      throw new Error("This category is already used by transactions. Its type cannot be changed.");
    }
  }

  if (values.type === "income") {
    const { data: existingBudgets, error: budgetError } = await supabase
      .from("budgets")
      .select("id")
      .eq("category_id", id)
      .eq("user_id", userId)
      .limit(1);
    if (budgetError) throw budgetError;
    if (existingBudgets?.length) {
      throw new Error("This category already has budgets. Delete its budgets before changing it to an income category.");
    }
  }
  const { data, error } = await supabase
    .from("categories")
    .update({ name: values.name.trim(), type: values.type })
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Category not found or you do not have permission to edit it.");
}

export async function deleteCategory(id) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Category not found or you do not have permission to delete it.");
}
