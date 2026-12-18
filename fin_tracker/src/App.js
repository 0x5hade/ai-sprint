import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/Dashboard/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
//import Analytics from './pages/Analytics';
//import Transactions from './pages/Transactions';
//import Categories from './pages/Categories';
//import Budgets from './pages/Budgets';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Placeholder until Member 1's Login page exists */}
        <Route
          path="/login"
          element={<div className="container py-5">Login page coming soon</div>}
        />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            {/* <Route path="/analytics" element={<Analytics />} /> */}
            {/* <Route path="/transactions" element={<Transactions />} />*/}
            {/* <Route path="/categories" element={<Categories />} />*/}
            {/* <Route path="/budgets" element={<Budgets />} />*/}
            {/* teammates' pages go here, one line each ^*/}
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
