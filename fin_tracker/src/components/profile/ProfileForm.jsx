import { useState } from "react";

function ProfileForm({ profile, onSubmit }) {
	const [fullName, setFullName] = useState(profile.full_name);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!fullName.trim()) {
			setError("Enter your full name.");
			return;
		}

		setSaving(true);
		setError("");
		setSuccess(false);
		try {
			await onSubmit({ full_name: fullName });
			setSuccess(true);
		} catch (err) {
			setError(err.message);
		}
		setSaving(false);
	};

	return (
		<form className="card shadow-sm border-0 rounded-3 mb-4" onSubmit={handleSubmit}>
			<div className="card-body">
				{error ? <div className="alert alert-danger">{error}</div> : null}
				{success ? <div className="alert alert-success">Profile updated.</div> : null}
				<div className="row g-3">
					<div className="col-md-6">
						<label className="form-label" htmlFor="full_name">
							Full name
						</label>
						<input
							id="full_name"
							name="full_name"
							className="form-control"
							value={fullName}
							onChange={(e) => setFullName(e.target.value)}
							required
						/>
					</div>
					<div className="col-md-6">
						<label className="form-label" htmlFor="email">
							Email
						</label>
						<input
							id="email"
							className="form-control"
							value={profile.email ?? ""}
							disabled
							readOnly
						/>
					</div>
					<div className="col-12">
						<small className="text-muted">
							Member since {new Date(profile.created_at).toLocaleDateString("en-CA")}
						</small>
					</div>
				</div>
				<div className="d-flex justify-content-end mt-3">
					<button type="submit" className="btn btn-primary" disabled={saving}>
						{saving ? "Saving..." : "Save changes"}
					</button>
				</div>
			</div>
		</form>
	);
}

export default ProfileForm;
