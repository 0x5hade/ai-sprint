import { supabase } from "./supabaseClient";

export async function getTransactions() {
	const { data, error } = await supabase
		.from("transactions")
		.select("id, amount, type, description, transaction_date, category_id, categories(name)")
		.order("transaction_date", { ascending: false })
		.order("created_at", { ascending: false });

	if (error) throw error;
	return data;
}

export async function getCategories() {
	const { data, error } = await supabase
		.from("categories")
		.select("id, name, type")
		.order("name");
	console.log(data);

	if (error) throw error;
	return data;
}

export async function addTransaction(transaction) {
	const { data: auth, error: authError } = await supabase.auth.getUser();
	if (authError) throw authError;

	const { error } = await supabase
		.from("transactions")
		.insert({ ...transaction, user_id: auth.user.id });

	if (error) throw error;
}

export async function updateTransaction(id, values) {
	const { data, error } = await supabase
		.from("transactions")
		.update(values)
		.eq("id", id)
		.select("id");

	if (error) throw error;
	if (data.length === 0) throw new Error("Transaction not found.");
}

export async function deleteTransaction(id) {
	const { data, error } = await supabase.from("transactions").delete().eq("id", id).select("id");

	if (error) throw error;
	if (data.length === 0) throw new Error("Transaction not found.");
}
