import { useState } from "react";

const emptyForm = () => ({
	current_password: "",
	new_password: "",
	confirm_password: "",
});

function PasswordForm({ onSubmit }) {
	const [form, setForm] = useState(emptyForm);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState(false);

	const handleChange = (e) => {
		const { name, value } = e.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSuccess(false);

		if (form.new_password.length < 6) {
			setError("New password must be at least 6 characters.");
			return;
		}
		if (form.new_password !== form.confirm_password) {
			setError("New password and confirmation do not match.");
			return;
		}

		setSaving(true);
		setError("");
		try {
			await onSubmit(form.current_password, form.new_password);
			setForm(emptyForm());
			setSuccess(true);
		} catch (err) {
			setError(err.message);
		}
		setSaving(false);
	};

	return (
		<form className="card shadow-sm border-0 rounded-3 mb-4" onSubmit={handleSubmit}>
			<div className="card-body">
				<h5 className="fw-bold mb-3">Change password</h5>
				{error ? <div className="alert alert-danger">{error}</div> : null}
				{success ? <div className="alert alert-success">Password updated.</div> : null}
				<div className="row g-3">
					<div className="col-12">
						<label className="form-label" htmlFor="current_password">
							Current password
						</label>
						<input
							id="current_password"
							name="current_password"
							type="password"
							className="form-control"
							value={form.current_password}
							onChange={handleChange}
							autoComplete="current-password"
							required
						/>
					</div>
					<div className="col-md-6">
						<label className="form-label" htmlFor="new_password">
							New password
						</label>
						<input
							id="new_password"
							name="new_password"
							type="password"
							className="form-control"
							value={form.new_password}
							onChange={handleChange}
							autoComplete="new-password"
							required
						/>
					</div>
					<div className="col-md-6">
						<label className="form-label" htmlFor="confirm_password">
							Confirm new password
						</label>
						<input
							id="confirm_password"
							name="confirm_password"
							type="password"
							className="form-control"
							value={form.confirm_password}
							onChange={handleChange}
							autoComplete="new-password"
							required
						/>
					</div>
				</div>
				<div className="d-flex justify-content-end mt-3">
					<button type="submit" className="btn btn-primary" disabled={saving}>
						{saving ? "Saving..." : "Update password"}
					</button>
				</div>
			</div>
		</form>
	);
}

export default PasswordForm;
