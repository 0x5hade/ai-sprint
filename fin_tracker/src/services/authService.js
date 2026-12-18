import { supabase } from "./supabaseClient";

// Supabase errors are technical. This turns them into short messages users can understand.
function friendlyMessage(error) {
	const text = error.message || "";

	if (text.includes("Invalid login credentials")) {
		return "Incorrect email or password.";
	}
	if (text.includes("Email not confirmed")) {
		return "Please confirm your email first. Check your inbox.";
	}
	if (text.includes("already registered")) {
		return "This email is already registered. Try logging in instead.";
	}
	if (text.toLowerCase().includes("rate limit")) {
		return "Too many attempts. Please wait a minute and try again.";
	}
	return text || "Something went wrong. Please try again.";
}

// Logs the user in. Throws an Error with a friendly message if it fails.
export async function loginUser(email, password) {
	const { error } = await supabase.auth.signInWithPassword({ email, password });
	if (error) throw new Error(friendlyMessage(error));
}

// Creates a new account.
// The full name is sent as "metadata" so the database trigger can copy it into the profiles table.
// Returns { needsEmailConfirmation: true } when Supabase wants the user to confirm their email first.
export async function registerUser(fullName, email, password) {
	const { data, error } = await supabase.auth.signUp({
		email,
		password,
		options: { data: { full_name: fullName } },
	});
	if (error) throw new Error(friendlyMessage(error));

	// When email confirmation is ON, Supabase does not return an error for an existing email.
	// It returns a user with an empty identities list instead.
	if (data.user && data.user.identities && data.user.identities.length === 0) {
		throw new Error("This email is already registered. Try logging in instead.");
	}

	// No session means the user must confirm their email before logging in.
	return { needsEmailConfirmation: !data.session };
}
