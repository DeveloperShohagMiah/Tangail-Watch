import * as React from 'react';
import { useSelector } from 'react-redux';
import { Loader2 } from 'lucide-react';
import AppRoutes from '@/routes/AppRoutes.jsx';
import { useMeQuery } from '@/features/auth/authApi.js';
import { selectIsAuthenticated } from '@/features/auth/authSlice.js';
import { useRealtimeNotifications } from '@/hooks/useRealtimeNotifications.js';
import { applyPreferences, loadPreferences } from '@/pages/dashboard/SettingsPage.jsx';

import { useLanguage } from '@/hooks/useLanguage.js';
export default function App() {
  const { t } = useLanguage();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  useRealtimeNotifications(isAuthenticated);

  React.useEffect(() => {
    applyPreferences(loadPreferences());
  }, []);

  // Establish the cookie-based session once on startup.
  const { isLoading } = useMeQuery();

  if (isLoading) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 text-muted-foreground">
        <div className="flex h-12 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground"><EyeMark /></div>
        <p className="flex items-center gap-2 text-sm"><Loader2 className="h-4 w-4 animate-spin" />{t("Loading Tangail Watch…")}</p>
      </div>
    );
  }

  return <AppRoutes />;
}

function EyeMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
