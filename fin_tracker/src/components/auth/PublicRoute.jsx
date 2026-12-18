import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { supabase } from "../../services/supabaseClient";
import LoadingSpinner from "../Dashboard/LoadingSpinner";

// The opposite of ProtectedRoute: Login and Register are only for logged-out users.
// If the user is already logged in, send them to the dashboard.
function PublicRoute() {
	const [status, setStatus] = useState("loading");

	useEffect(() => {
		supabase.auth.getSession().then(({ data }) => {
			setStatus(data.session ? "in" : "out");
		});

		const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
			setStatus(session ? "in" : "out");
		});

		return () => listener.subscription.unsubscribe();
	}, []);

	if (status === "loading") return <LoadingSpinner />;
	if (status === "in") return <Navigate to="/dashboard" replace />;
	return <Outlet />;
}

export default PublicRoute;
