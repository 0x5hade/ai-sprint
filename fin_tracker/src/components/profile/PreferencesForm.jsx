import { useState } from "react";

export const currencies = [
	{ code: "EGP", label: "Egyptian Pound (EGP)" },
	{ code: "USD", label: "US Dollar (USD)" },
	{ code: "EUR", label: "Euro (EUR)" },
	{ code: "GBP", label: "British Pound (GBP)" },
	{ code: "SAR", label: "Saudi Riyal (SAR)" },
	{ code: "AED", label: "UAE Dirham (AED)" },
];

function PreferencesForm({ profile, onSubmit }) {
	const [currency, setCurrency] = useState(profile.currency);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSaving(true);
		setError("");
		setSuccess(false);
		try {
			await onSubmit({ currency });
			setSuccess(true);
		} catch (err) {
			setError(err.message);
		}
		setSaving(false);
	};

	return (
		<form className="card shadow-sm border-0 rounded-3 mb-4" onSubmit={handleSubmit}>
			<div className="card-body">
				<h5 className="fw-bold mb-3">Preferences</h5>
				{error ? <div className="alert alert-danger">{error}</div> : null}
				{success ? <div className="alert alert-success">Preferences saved.</div> : null}
				<div className="row g-3">
					<div className="col-md-6">
						<label className="form-label" htmlFor="currency">
							Currency
						</label>
						<select
							id="currency"
							name="currency"
							className="form-select"
							value={currency}
							onChange={(e) => setCurrency(e.target.value)}>
							{currencies.map((c) => (
								<option key={c.code} value={c.code}>
									{c.label}
								</option>
							))}
						</select>
					</div>
				</div>
				<div className="d-flex justify-content-end mt-3">
					<button type="submit" className="btn btn-primary" disabled={saving}>
						{saving ? "Saving..." : "Save preferences"}
					</button>
				</div>
			</div>
		</form>
	);
}

export default PreferencesForm;
