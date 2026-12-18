import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/Dashboard/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import Categories from "./pages/Categories";
import Budgets from "./pages/Budgets";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PublicRoute from "./components/auth/PublicRoute";

function App() {
	return (
		<BrowserRouter>
			<Routes>
				{/* Placeholder until Member 1's Login page exists */}
				<Route element={<PublicRoute />}>
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />
				</Route>

				<Route element={<ProtectedRoute />}>
					<Route element={<MainLayout />}>
						<Route path="/dashboard" element={<Dashboard />} />
						<Route path="/transactions" element={<Transactions />} />
						<Route path="/profile" element={<Profile />} />
						<Route path="/settings" element={<Settings />} />
						<Route path="/analytics" element={<Analytics />} />
						<Route path="/categories" element={<Categories />} />
						<Route path="/budgets" element={<Budgets />} />
						{/* teammates' pages go here, one line each ^*/}
					</Route>
				</Route>

				<Route path="*" element={<Navigate to="/dashboard" replace />} />
			</Routes>
		</BrowserRouter>
	);
}

export default App;
