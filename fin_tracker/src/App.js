import { useEffect, useState } from "react";
import { supabase } from "./services/supabaseClient";
import Transactions from "./pages/Transactions";

function App() {
	const [ready, setReady] = useState(false);

	useEffect(() => {
		supabase.auth
			.signInWithPassword({
				email: process.env.REACT_APP_TEST_EMAIL,
				password: process.env.REACT_APP_TEST_PASSWORD,
			})
			.then(({ error }) => {
				if (error) console.error(error.message);
				setReady(true);
			});
	}, []);

	return ready ? <Transactions /> : null;
}

export default App;
