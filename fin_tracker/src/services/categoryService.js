
import { supabase } from './supabaseClient';

export const DEFAULT_CATEGORIES = [
  { name: 'Salary', type: 'income' },
  { name: 'Freelance', type: 'income' },
  { name: 'Investments', type: 'income' },
  { name: 'Other', type: 'income' },
  { name: 'Food', type: 'expense' },
  { name: 'Transportation', type: 'expense' },
  { name: 'Shopping', type: 'expense' },
  { name: 'Bills', type: 'expense' },
  { name: 'Entertainment', type: 'expense' },
];

async function requireUserId() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const id = data.session?.user?.id;
  if (!id) throw new Error('You must be signed in.');
  return id;
}

function toError(error, context) {
  if (!error) return null;
  if (error.code === '23505') {
    return new Error('A category with this name and type already exists.');
  }
  if (error.code === '23503') {
    return new Error(
      context === 'delete'
        ? 'This category is used by transactions and cannot be deleted. Reassign or delete those transactions first.'
        : 'Your profile was not found. Log out and log in again (or ask the team to run the profile backfill SQL).'
    );
  }
  if (error.code === '23514') {
    return new Error(error.message);
  }
  return new Error(error.message || 'Something went wrong. Please try again.');
}

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, type, created_at')
    .order('name', { ascending: true });
  if (error) throw toError(error);
  return data ?? [];
}

export async function createCategory({ name, type }) {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('categories')
    .insert({ user_id: userId, name: name.trim(), type })
    .select()
    .single();
  if (error) throw toError(error, 'create');
  return data;
}

// Only the name can be changed. The type is locked because transactions
// and budgets depend on it (the database also enforces this).
export async function updateCategory(id, { name }) {
  const { data, error } = await supabase
    .from('categories')
    .update({ name: name.trim() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw toError(error, 'update');
  return data;
}

export async function deleteCategory(id) {
  const { count, error: countError } = await supabase
    .from('transactions')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id);
  if (countError) throw toError(countError);
  if (count > 0) {
    throw new Error(
      `This category is used by ${count} transaction${count === 1 ? '' : 's'} and cannot be deleted. Reassign or delete them first.`
    );
  }

  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw toError(error, 'delete');
}

export async function seedDefaultCategories() {
  const userId = await requireUserId();
  const rows = DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: userId }));
  const { error } = await supabase.from('categories').insert(rows);
  if (error) throw toError(error, 'create');
}
