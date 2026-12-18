import { useEffect, useState } from "react";
import ProfileForm from "../components/profile/ProfileForm";
import { getProfile, saveProfile } from "../services/profileService";

function Profile() {
	const [profile, setProfile] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		getProfile()
			.then(setProfile)
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	}, []);

	const handleSave = async (values) => {
		await saveProfile({ ...values, currency: profile.currency });
		setProfile((prev) => ({ ...prev, full_name: values.full_name.trim() }));
	};

	return (
		<div className="container py-4">
			<div className="d-flex justify-content-between align-items-center mb-4">
				<h2 className="fw-bold mb-0">Profile</h2>
			</div>

			{error && <div className="alert alert-danger">{error}</div>}

			{loading ? (
				<div className="text-center py-5">
					<div className="spinner-border text-primary" role="status">
						<span className="visually-hidden">Loading...</span>
					</div>
				</div>
			) : profile ? (
				<ProfileForm profile={profile} onSubmit={handleSave} />
			) : null}
		</div>
	);
}

export default Profile;
