import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

export default function AdminProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-vh-100 bg-dark d-flex align-items-center justify-content-center text-white">
        <div className="spinner-border text-success me-2" role="status" />
        <span className="fw-bold">Verifying Admin Permissions...</span>
      </div>
    );
  }

  // If user is unauthenticated, redirect to separate Admin Login page
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  // STRICT REQUIREMENT: If user is logged in as farmer (e.g. role !== 'admin'), redirect to farmer dashboard
  if (user.role !== 'admin' && user.role !== 'Admin') {
    console.warn(`[FRONTEND SECURITY] Non-admin user (${user.name || user.mobileNumber}) attempted to access /admin route. Redirecting to /dashboard.`);
    return <Navigate to="/dashboard" replace />;
  }

  return children ? children : <Outlet />;
}
