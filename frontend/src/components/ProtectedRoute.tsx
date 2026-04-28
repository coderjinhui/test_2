import { Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from '../stores/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <Spin
        size="large"
        style={{ display: 'block', textAlign: 'center', marginTop: 120 }}
      />
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
