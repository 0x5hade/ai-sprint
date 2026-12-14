import { supabase } from "../supabaseClient";

export async function getTransactions() {
	const { data, error } = await supabase
		.from("transactions")
		.select("id, amount, type, description, transaction_date, category_id, categories(name)")
		.order("transaction_date", { ascending: false })
		.order("created_at", { ascending: false });

	if (error) throw error;
	return data;
}
