import { supabase } from "./supabaseClient";

async function getCurrentUser() {
	const { data, error } = await supabase.auth.getUser();
	if (error) throw error;
	if (!data.user) throw new Error("You must be logged in to manage your profile.");
	return data.user;
}

export async function getProfile() {
	const user = await getCurrentUser();
	const { data, error } = await supabase
		.from("profiles")
		.select("id, full_name, currency, created_at, updated_at")
		.eq("id", user.id)
		.maybeSingle();

	if (error) throw error;

	return {
		id: user.id,
		email: user.email,
		full_name: data?.full_name ?? "",
		currency: data?.currency ?? "EGP",
		created_at: data?.created_at ?? user.created_at,
	};
}

export async function saveProfile(values) {
	const user = await getCurrentUser();
	const { data, error } = await supabase
		.from("profiles")
		.update({
			full_name: values.full_name.trim(),
			currency: values.currency,
			updated_at: new Date().toISOString(),
		})
		.eq("id", user.id)
		.select("id");

	if (error) throw error;
	if (data.length === 0) throw new Error("Profile not found.");
}

export async function updatePassword(currentPassword, newPassword) {
	const user = await getCurrentUser();

	const { error: verifyError } = await supabase.auth.signInWithPassword({
		email: user.email,
		password: currentPassword,
	});
	if (verifyError) throw new Error("Current password is incorrect.");

	const { error } = await supabase.auth.updateUser({ password: newPassword });
	if (error) throw error;
}
