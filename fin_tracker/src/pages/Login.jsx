import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import { loginUser } from "../services/authService";

function Login() {
	const navigate = useNavigate();

	const [form, setForm] = useState({ email: "", password: "" });
	const [errors, setErrors] = useState({}); // one message per field
	const [serverError, setServerError] = useState(""); // error coming from Supabase
	const [loading, setLoading] = useState(false);

	// Runs every time the user types: updates the field that changed.
	const handleChange = (e) => {
		const { name, value } = e.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	// Checks the form and returns an object of error messages (empty object = all good).
	const validate = () => {
		const newErrors = {};

		if (!form.email.trim()) {
			newErrors.email = "Email is required.";
		} else if (!/\S+@\S+\.\S+/.test(form.email)) {
			newErrors.email = "Please enter a valid email address.";
		}

		if (!form.password) {
			newErrors.password = "Password is required.";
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
			await loginUser(form.email.trim(), form.password);
			navigate("/dashboard");
		} catch (err) {
			setServerError(err.message);
		}
		setLoading(false);
	};

	return (
		<AuthLayout
			title="Welcome back"
			subtitle="Log in to manage your finances."
			footer={
				<>
					Don't have an account? <Link to="/register">Register</Link>
				</>
			}
		>
			{serverError ? <div className="alert alert-danger">{serverError}</div> : null}

			<form onSubmit={handleSubmit} noValidate>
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

				<div className="mb-4">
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
							placeholder="Your password"
							value={form.password}
							onChange={handleChange}
							autoComplete="current-password"
						/>
						{errors.password ? <div className="invalid-feedback">{errors.password}</div> : null}
					</div>
				</div>

				<button type="submit" className="btn btn-primary w-100" disabled={loading}>
					{loading ? "Logging in..." : "Log in"}
				</button>
			</form>
		</AuthLayout>
	);
}

export default Login;
