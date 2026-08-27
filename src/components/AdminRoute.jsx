import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <div className="p-16 text-center text-mist">Loading…</div>;
  if (!user || !isAdmin) return <Navigate to="/login" replace />;
  return children;
}
