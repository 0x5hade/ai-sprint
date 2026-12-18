import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { supabase } from '../../services/supabaseClient';
import LoadingSpinner from './LoadingSpinner';

function ProtectedRoute() {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setStatus(data.session ? 'in' : 'out');
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setStatus(session ? 'in' : 'out');
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  if (status === 'loading') return <LoadingSpinner />;
  if (status === 'out') return <Navigate to="/login" replace />;
  return <Outlet />;
}

export default ProtectedRoute;