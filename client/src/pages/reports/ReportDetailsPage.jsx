import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  CalendarDays,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  Camera,
  Info,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { EmptyState, ErrorState } from '@/components/common/StateViews.jsx';
import { ReportCard } from '@/components/reports/ReportCard.jsx';
import { Reveal, Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { PhotoGallery } from '@/components/reports/PhotoGallery.jsx';
import { StatusTimeline } from '@/components/reports/StatusTimeline.jsx';
import { ShareButton, ReportAbuseDialog } from '@/components/reports/ReportActions.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import { useGetReportQuery } from '@/features/reports/reportsApi.js';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '@/features/auth/authSlice.js';
import { CategoryIcon, formatDate, formatDateTime, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
export default function ReportDetailsPage() {
  const { t } = useLanguage();
  const { id } = useParams();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { data, isLoading, isError, error, refetch } = useGetReportQuery(id);
  const report = data?.data?.report;
  const related = data?.data?.related || [];

  if (isLoading) {
    return (
      <div className="container-page py-10">
        <Skeleton className="mb-6 h-5 w-40" />
        <Skeleton className="mb-4 h-10 w-2/3" />
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4"><Skeleton className="h-64 w-full" /><Skeleton className="h-32 w-full" /></div>
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="container-page py-10">
        <ErrorState message={errorMessage(error) || 'This report is not publicly available.'} onRetry={() => refetch()} />
        <div className="mt-6"><Button asChild variant="outline"><Link to="/reports"><ArrowLeft className="h-4 w-4" />{t("Back to reports")}</Link></Button></div>
      </div>
    );
  }

  const coordinates = report.location?.coordinates;

  return (
    <div className="container-page py-8 lg:py-12">
      <Reveal variant="down" className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="rounded-full"><Link to="/reports"><ArrowLeft className="h-4 w-4" />{t("All reports")}</Link></Button>
        <div className="flex items-center gap-2">
          <ShareButton title={report.title} id={report.id} />
          <ReportAbuseDialog reportId={report.id} isAuthenticated={isAuthenticated} />
        </div>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Reveal variant="left" className="min-w-0 space-y-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1.5 border-primary/20 bg-primary/5 text-primary">
                <CategoryIcon name={report.category?.icon} className="h-3.5 w-3.5" /> {report.category?.name || 'Uncategorised'}
              </Badge>
              {report.subcategory?.name && <Badge variant="secondary">{report.subcategory.name}</Badge>}
              <StatusBadge status={report.status} />
              {report.verification?.isVerified && <Badge variant="success"><ShieldCheck className="mr-1 h-3 w-3" />{t("Verified")}</Badge>}
              {report.isSample && <Badge variant="warning">{t("Sample data")}</Badge>}
            </div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{report.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{[report.unionOrWard, report.upazila, report.district].filter(Boolean).join(', ') || t("Tangail")}</span>
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> Submitted {formatDate(report.createdAt)}</span>
              {report.dateObserved && <span className="inline-flex items-center gap-1.5"><Eye className="h-4 w-4" /> Observed {formatDate(report.dateObserved)}</span>}
            </div>
          </div>

          {report.isSample && (
            <Alert variant="warning">
              <Info className="h-4 w-4" />
              <AlertTitle>{t("Demonstration data")}</AlertTitle>
              <AlertDescription>{t("This is a fictional sample report included to demonstrate the platform. It does not describe a real incident in Tangail.")}</AlertDescription>
            </Alert>
          )}

          {report.location?.approximate && (
            <Alert>
              <ShieldCheck className="h-4 w-4" />
              <AlertDescription>{t("This report is sensitive. The precise location and locality are hidden to protect privacy; the map shows an approximate area only.")}</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader><CardTitle className="text-base">{t("Description")}</CardTitle></CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-sm leading-7 text-foreground/85">{report.description}</p>
              {report.resolution?.note && report.status === 'resolved' && (
                <div className="mt-5 rounded-lg border border-success/30 bg-success/5 p-4">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-success"><ShieldCheck className="h-4 w-4" />{t("Resolution update")}</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{report.resolution.note}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {report.images?.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Camera className="h-4 w-4" />{t("Photos")}<span className="text-sm font-normal text-muted-foreground">({report.images.length})</span></CardTitle></CardHeader>
              <CardContent><PhotoGallery images={report.images} /></CardContent>
            </Card>
          )}

          {coordinates && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("Location")}</CardTitle>
                {report.location?.approximate && <p className="text-xs text-muted-foreground">{t("Approximate area shown for privacy")}</p>}
              </CardHeader>
              <CardContent>
                <ReportMap reports={[report]} height="320px" />
                {!report.location?.approximate && coordinates[0] !== 0 && (
                  <p className="mt-3 font-mono text-xs text-muted-foreground">{coordinates[1].toFixed(5)}, {coordinates[0].toFixed(5)}</p>
                )}
              </CardContent>
            </Card>
          )}
        </Reveal>

        <Reveal variant="right" delay={0.1} className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">{t("Current status")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{t("Status")}</span><StatusBadge status={report.status} /></div>
              <Separator />
              <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{t("Verified")}</span><span className="text-sm font-medium">{report.verification?.isVerified ? t("Yes") : 'Pending'}</span></div>
              <Separator />
              <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{t("Priority")}</span><span className="text-sm font-medium capitalize">{report.priority}</span></div>
              <Separator />
              <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{t("Last updated")}</span><span className="text-sm font-medium">{formatDateTime(report.updatedAt)}</span></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">{t("Progress updates")}</CardTitle></CardHeader>
            <CardContent><StatusTimeline history={report.statusHistory} /></CardContent>
          </Card>

          <Card className="border-amber-300/50 bg-amber-50/50 dark:bg-amber-950/20">
            <CardContent className="flex gap-3 p-5">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
              <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">{t("Community reports are unverified observations. Do not confront anyone or share personal information. For emergencies, contact the appropriate authorities directly.")}</p>
            </CardContent>
          </Card>
        </Reveal>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-xl font-extrabold tracking-tight">{t("Related reports")}</h2>
          <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => <StaggerItem key={item.id} className="h-full"><ReportCard report={item} /></StaggerItem>)}
          </Stagger>
        </section>
      )}
    </div>
  );
}
