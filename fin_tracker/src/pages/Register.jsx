import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import { registerUser } from "../services/authService";

function Register() {
	const navigate = useNavigate();

	const [form, setForm] = useState({
		full_name: "",
		email: "",
		password: "",
		confirm_password: "",
	});
	const [errors, setErrors] = useState({}); // one message per field
	const [serverError, setServerError] = useState(""); // error coming from Supabase
	const [loading, setLoading] = useState(false);
	const [needsConfirmation, setNeedsConfirmation] = useState(false);

	// Runs every time the user types: updates the field that changed.
	const handleChange = (e) => {
		const { name, value } = e.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	// Checks the form and returns an object of error messages (empty object = all good).
	const validate = () => {
		const newErrors = {};

		if (!form.full_name.trim()) {
			newErrors.full_name = "Full name is required.";
		} else if (form.full_name.trim().length > 100) {
			newErrors.full_name = "Full name must be 100 characters or less.";
		}

		if (!form.email.trim()) {
			newErrors.email = "Email is required.";
		} else if (!/\S+@\S+\.\S+/.test(form.email)) {
			newErrors.email = "Please enter a valid email address.";
		}

		if (!form.password) {
			newErrors.password = "Password is required.";
		} else if (form.password.length < 6) {
			newErrors.password = "Password must be at least 6 characters.";
		}

		if (form.confirm_password !== form.password) {
			newErrors.confirm_password = "Passwords do not match.";
		}

		return newErrors;
	};

	const handleSubmit = async (e) => {
		e.preventDefault(); // stop the browser from reloading the page
		setServerError("");

		const newErrors = validate();
		setErrors(newErrors);
		if (Object.keys(newErrors).length > 0) return; // stop if something is wrong

		setLoading(true);
		try {
			const result = await registerUser(
				form.full_name.trim(),
				form.email.trim(),
				form.password
			);

			if (result.needsEmailConfirmation) {
				setNeedsConfirmation(true); // show the "check your email" message
			} else {
				navigate("/dashboard"); // the user is already logged in
			}
		} catch (err) {
			setServerError(err.message);
		}
		setLoading(false);
	};

	// After registering, if Supabase needs email confirmation, show this message instead of the form.
	if (needsConfirmation) {
		return (
			<AuthLayout
				title="Check your email"
				subtitle="Your account was created."
				footer={<Link to="/login">Back to login</Link>}
			>
				<div className="alert alert-success mb-0">
					We sent a confirmation link to <strong>{form.email}</strong>. Click it, then log in.
				</div>
			</AuthLayout>
		);
	}

	return (
		<AuthLayout
			title="Create your account"
			subtitle="Start tracking your income and expenses."
			footer={
				<>
					Already have an account? <Link to="/login">Log in</Link>
				</>
			}
		>
			{serverError ? <div className="alert alert-danger">{serverError}</div> : null}

			<form onSubmit={handleSubmit} noValidate>
				<div className="mb-3">
					<label className="form-label" htmlFor="full_name">
						Full name
					</label>
					<div className="input-group">
						<span className="input-group-text">
							<i className="bi bi-person"></i>
						</span>
						<input
							id="full_name"
							name="full_name"
							type="text"
							className={`form-control ${errors.full_name ? "is-invalid" : ""}`}
							placeholder="Your full name"
							value={form.full_name}
							onChange={handleChange}
							autoComplete="name"
						/>
						{errors.full_name ? <div className="invalid-feedback">{errors.full_name}</div> : null}
					</div>
				</div>

				<div className="mb-3">
					<label className="form-label" htmlFor="email">
						Email
					</label>
					<div className="input-group">
						<span className="input-group-text">
							<i className="bi bi-envelope"></i>
						</span>
						<input
							id="email"
							name="email"
							type="email"
							className={`form-control ${errors.email ? "is-invalid" : ""}`}
							placeholder="you@example.com"
							value={form.email}
							onChange={handleChange}
							autoComplete="email"
						/>
						{errors.email ? <div className="invalid-feedback">{errors.email}</div> : null}
					</div>
				</div>

				<div className="mb-3">
					<label className="form-label" htmlFor="password">
						Password
					</label>
					<div className="input-group">
						<span className="input-group-text">
							<i className="bi bi-lock"></i>
						</span>
						<input
							id="password"
							name="password"
							type="password"
							className={`form-control ${errors.password ? "is-invalid" : ""}`}
							placeholder="At least 6 characters"
							value={form.password}
							onChange={handleChange}
							autoComplete="new-password"
						/>
						{errors.password ? <div className="invalid-feedback">{errors.password}</div> : null}
					</div>
				</div>

				<div className="mb-4">
					<label className="form-label" htmlFor="confirm_password">
						Confirm password
					</label>
					<div className="input-group">
						<span className="input-group-text">
							<i className="bi bi-lock-fill"></i>
						</span>
						<input
							id="confirm_password"
							name="confirm_password"
							type="password"
							className={`form-control ${errors.confirm_password ? "is-invalid" : ""}`}
							placeholder="Repeat your password"
							value={form.confirm_password}
							onChange={handleChange}
							autoComplete="new-password"
						/>
						{errors.confirm_password ? (
							<div className="invalid-feedback">{errors.confirm_password}</div>
						) : null}
					</div>
				</div>

				<button type="submit" className="btn btn-primary w-100" disabled={loading}>
					{loading ? "Creating account..." : "Create account"}
				</button>
			</form>
		</AuthLayout>
	);
}

export default Register;
