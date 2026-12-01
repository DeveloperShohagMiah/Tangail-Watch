import { Link } from 'react-router-dom';
import { Settings2, Database, CloudUpload, FileWarning, Tags } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';

import { useLanguage } from '@/hooks/useLanguage.js';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader.jsx';
export default function AdminSettingsPage() {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl space-y-6">
      <DashboardPageHeader title={t('Admin settings')} description={t('Operational notes for platform administrators.')} icon={Settings2} />

      <Alert variant="warning">
        <FileWarning className="h-4 w-4" />
        <AlertTitle>{t("Sample data in development")}</AlertTitle>
        <AlertDescription>{t("When running without MONGODB_URI, the in-memory database is seeded on every start with clearly-labelled fictional reports. Configure a real MongoDB deployment for production use.")}</AlertDescription>
      </Alert>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Database className="h-4 w-4 text-primary" />{t("Data & storage")}</CardTitle><CardDescription>{t("MongoDB is the source of truth for reports, users, categories and notifications.")}</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border p-3"><span className="text-sm">{t("Database connection")}</span><Badge variant="info">{t("Configured via server .env")}</Badge></div>
          <div className="flex items-center justify-between rounded-lg border p-3"><span className="text-sm">{t("Report photos")}</span><Badge variant="warning">{t("Requires Cloudinary config")}</Badge></div>
          <p className="text-xs text-muted-foreground">{t("If Cloudinary credentials are missing, photo upload endpoints return a clear error and the rest of the platform keeps working.")}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><CloudUpload className="h-4 w-4 text-primary" />{t("Moderation policy")}</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>{t("New submissions are never public until an authorised moderator approves them.")}</p>
          <p>{t("Sensitive reports must use restricted or private visibility, and their precise location is masked publicly.")}</p>
          <p>{t("Internal moderation notes are never included in public or owner API responses.")}</p>
          <div className="pt-2"><Button asChild variant="outline" size="sm"><Link to="/about#guidelines"><Tags className="h-4 w-4" />{t("Community guidelines")}</Link></Button></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Settings2 className="h-4 w-4 text-primary" />{t("Appearance")}</CardTitle></CardHeader>
        <CardContent><p className="text-sm text-muted-foreground">{t("Personal appearance preferences are available in your citizen settings.")}</p><div className="mt-3"><Button asChild variant="outline" size="sm"><Link to="/dashboard/settings">{t("Open settings")}</Link></Button></div></CardContent>
      </Card>
    </div>
  );
}
