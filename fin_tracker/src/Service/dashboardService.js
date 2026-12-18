import { supabase } from '../supabaseClient';

export async function fetchDashboardData() {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return { signedIn: false, fullName: '', transactions: [], budgets: [] };
  }

  const [profileRes, transactionsRes, budgetsRes] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', session.user.id).maybeSingle(),
    supabase
      .from('transactions')
      .select('id, type, amount, description, transaction_date, created_at, categories(name)')
      .order('transaction_date', { ascending: false }),
    supabase.from('budgets').select('id, amount, month, year'),
  ]);

  if (transactionsRes.error) throw transactionsRes.error;
  if (budgetsRes.error) throw budgetsRes.error;

  return {
    signedIn: true,
    fullName: profileRes.data?.full_name || '',
    transactions: transactionsRes.data,
    budgets: budgetsRes.data,
  };
}