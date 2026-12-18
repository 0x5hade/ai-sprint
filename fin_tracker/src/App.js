import { useEffect, useState } from "react";
import { supabase } from "./services/supabaseClient";
import Transactions from "./pages/Transactions";
import Analytics from "./pages/Analytics";

function App() {
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState("transactions");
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

  if (!ready) return null;

  return (
    <div>
      <button onClick={() => setPage("transactions")}>Transactions</button>
      <button onClick={() => setPage("analytics")}>Analytics</button>
      {page === "analytics" ? <Analytics /> : <Transactions />}
    </div>
  );
}

export default App;
