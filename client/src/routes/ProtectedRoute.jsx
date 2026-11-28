import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useSelector } from 'react-redux';
import { Loader2 } from 'lucide-react';
import { selectAuthChecked, selectIsAuthenticated, selectCurrentUser } from '@/features/auth/authSlice.js';

import { useLanguage } from '@/hooks/useLanguage.js';
export default function ProtectedRoute({ roles, children }) {
  const { t } = useLanguage();
  const location = useLocation();
  const authChecked = useSelector(selectAuthChecked);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);

  if (!authChecked) {
    return (
      <div className="flex min-h-svh items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />{t("Checking your session…")}</div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  // The wrapped layout (citizen/admin dashboard shell) owns its own <Outlet />.
  return children ?? <Outlet />;
}
