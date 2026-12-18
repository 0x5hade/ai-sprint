import { useEffect, useState } from "react";
import PasswordForm from "../components/profile/PasswordForm";
import PreferencesForm from "../components/profile/PreferencesForm";
import { getProfile, saveProfile, updatePassword } from "../services/profileService";

function Settings() {
	const [profile, setProfile] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		getProfile()
			.then(setProfile)
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	}, []);

	const handleSavePreferences = async (values) => {
		await saveProfile({ full_name: profile.full_name, currency: values.currency });
		setProfile((prev) => ({ ...prev, currency: values.currency }));
	};

	const handleChangePassword = async (currentPassword, newPassword) => {
		await updatePassword(currentPassword, newPassword);
	};

	return (
		<div className="container py-4">
			<div className="d-flex justify-content-between align-items-center mb-4">
				<h2 className="fw-bold mb-0">Settings</h2>
			</div>

			{error && <div className="alert alert-danger">{error}</div>}

			{loading ? (
				<div className="text-center py-5">
					<div className="spinner-border text-primary" role="status">
						<span className="visually-hidden">Loading...</span>
					</div>
				</div>
			) : profile ? (
				<>
					<PreferencesForm profile={profile} onSubmit={handleSavePreferences} />
					<PasswordForm onSubmit={handleChangePassword} />
				</>
			) : null}
		</div>
	);
}

export default Settings;
