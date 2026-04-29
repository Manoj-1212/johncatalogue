import { Navigate } from 'react-router-dom';
import { useAdminStore } from '../store/adminStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const isAuthenticated = useAdminStore((state) => state.isAuthenticated());

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
