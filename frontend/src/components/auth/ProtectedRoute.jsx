import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute({ allowedRoles = [], children }) {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="box-card mx-auto max-w-md px-6 py-12 text-center">
        <h1 className="font-heading text-lg font-bold text-zinc-900">Access Restricted</h1>
        <p className="mt-2 text-sm text-zinc-500">
          You are signed in as <strong className="capitalize">{currentUser.role}</strong>. This page
          requires one of: <strong className="capitalize">{allowedRoles.join(', ')}</strong>.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link to="/" className="btn-outline text-xs">
            Back to Shop
          </Link>
          <Link to="/login" className="btn-blue text-xs">
            Switch Account
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
