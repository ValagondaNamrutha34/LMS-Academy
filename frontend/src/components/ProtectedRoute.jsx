import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, getDashboardPath } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner text="Checking your session..." />;
  }

  if (!user) {
    const roleHint = allowedRoles?.[0] === 'ROLE_ADMIN'
      ? 'admin'
      : allowedRoles?.[0] === 'ROLE_FACULTY'
        ? 'faculty'
        : 'student';
    return <Navigate to={`/login?role=${roleHint}`} state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
}
