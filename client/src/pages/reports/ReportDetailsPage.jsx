import { Link, useParams } from 'react-router-dom';
import { MapPin, CalendarDays, ShieldCheck, AlertTriangle, ArrowLeft, Camera, Info, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { ErrorState } from '@/components/common/StateViews.jsx';
import { ReportCard } from '@/components/reports/ReportCard.jsx';
import { Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { PhotoGallery } from '@/components/reports/PhotoGallery.jsx';
import { StatusTimeline } from '@/components/reports/StatusTimeline.jsx';
import { ShareButton, ReportAbuseDialog } from '@/components/reports/ReportActions.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import { useGetReportQuery } from '@/features/reports/reportsApi.js';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '@/features/auth/authSlice.js';
import { CategoryIcon, cn, formatDate, formatDateTime, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';

const panel = 'rounded-3xl border border-border/60 bg-card p-6 sm:p-7';
const panelTitle = 'text-base font-semibold tracking-tight';

export default function ReportDetailsPage() {
  const { t } = useLanguage();
  const { id } = useParams();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { data, isLoading, isError, error, refetch } = useGetReportQuery(id);
  const report = data?.data?.report;
  const related = data?.data?.related || [];

  if (isLoading) {
    return (
      <div className="container-page py-10 lg:py-14">
        <Skeleton className="mb-10 h-5 w-40" />
        <Skeleton className="mb-4 h-8 w-64 rounded-full" />
        <Skeleton className="mb-12 h-16 w-2/3" />
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4"><Skeleton className="h-72 w-full rounded-3xl" /><Skeleton className="h-32 w-full rounded-3xl" /></div>
          <Skeleton className="h-80 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="container-page py-10 lg:py-14">
        <ErrorState message={errorMessage(error) || t('This report is not publicly available.')} onRetry={() => refetch()} />
        <div className="mt-6"><Button asChild variant="outline" className="rounded-full"><Link to="/reports"><ArrowLeft className="h-4 w-4" />{t('Back to reports')}</Link></Button></div>
      </div>
    );
  }

  const coordinates = report.location?.coordinates;
  const place = [report.unionOrWard, report.upazila, report.district].filter(Boolean).join(', ') || t('Tangail');
  const statusRows = [
    { label: t('Status'), value: <StatusBadge status={report.status} /> },
    { label: t('Verified'), value: <span className="text-sm font-medium">{report.verification?.isVerified ? t('Yes') : t('Pending')}</span> },
    { label: t('Priority'), value: <span className="text-sm font-medium capitalize">{report.priority}</span> },
    { label: t('Last updated'), value: <span className="text-sm font-medium">{formatDateTime(report.updatedAt)}</span> },
  ];

  return (
    <div className="container-page py-8 lg:py-12">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-3 rounded-full text-muted-foreground hover:text-foreground">
          <Link to="/reports"><ArrowLeft className="h-4 w-4" />{t('All reports')}</Link>
        </Button>
        <div className="flex items-center gap-2">
          <ShareButton title={report.title} id={report.id} />
          <ReportAbuseDialog reportId={report.id} isAuthenticated={isAuthenticated} />
        </div>
      </div>

      {/* Header */}
      <header className="mt-10 max-w-4xl border-b border-border/60 pb-10 lg:mt-14 lg:pb-14">
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5 border-primary/20 bg-primary/5 text-primary">
            <CategoryIcon name={report.category?.icon} className="h-3.5 w-3.5" /> {t(report.category?.name || 'Uncategorised')}
          </Badge>
          {report.subcategory?.name && <Badge variant="secondary">{t(report.subcategory.name)}</Badge>}
          <StatusBadge status={report.status} />
          {report.verification?.isVerified && <Badge variant="success"><ShieldCheck className="mr-1 h-3 w-3" />{t('Verified')}</Badge>}
          {report.isSample && <Badge variant="warning">{t('Sample data')}</Badge>}
        </div>
        <h1 className="text-balance text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-6xl">{report.title}</h1>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden />{place}</span>
          <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" aria-hidden />{t('Submitted')} {formatDate(report.createdAt)}</span>
          {report.dateObserved && <span className="inline-flex items-center gap-2"><Eye className="h-4 w-4" aria-hidden />{t('Observed')} {formatDate(report.dateObserved)}</span>}
        </div>
      </header>

      <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
        {/* Main column */}
        <div className="min-w-0 space-y-12">
          {(report.isSample || report.location?.approximate) && (
            <div className="space-y-4">
              {report.isSample && (
                <Alert variant="warning" className="rounded-2xl">
                  <Info className="h-4 w-4" />
                  <AlertTitle>{t('Demonstration data')}</AlertTitle>
                  <AlertDescription>{t('This is a fictional sample report included to demonstrate the platform. It does not describe a real incident in Tangail.')}</AlertDescription>
                </Alert>
              )}
              {report.location?.approximate && (
                <Alert className="rounded-2xl">
                  <ShieldCheck className="h-4 w-4" />
                  <AlertDescription>{t('This report is sensitive. The precise location and locality are hidden to protect privacy; the map shows an approximate area only.')}</AlertDescription>
                </Alert>
              )}
            </div>
          )}

          <section aria-labelledby="report-description">
            <h2 id="report-description" className="text-2xl font-semibold tracking-tight">{t('Description')}</h2>
            <p className="mt-5 max-w-3xl whitespace-pre-line text-base leading-8 text-foreground/85 sm:text-lg sm:leading-8">{report.description}</p>
            {report.resolution?.note && report.status === 'resolved' && (
              <div className="mt-8 max-w-3xl rounded-2xl border border-success/30 border-l-4 border-l-success bg-success/5 p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-success"><ShieldCheck className="h-4 w-4" aria-hidden />{t('Resolution update')}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{report.resolution.note}</p>
              </div>
            )}
          </section>

          {report.images?.length > 0 && (
            <section aria-labelledby="report-photos">
              <h2 id="report-photos" className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
                <Camera className="h-5 w-5 text-primary" aria-hidden />{t('Photos')}
                <span className="text-base font-normal text-muted-foreground">({report.images.length})</span>
              </h2>
              <div className="mt-5"><PhotoGallery images={report.images} /></div>
            </section>
          )}

          {coordinates && (
            <section aria-labelledby="report-location">
              <h2 id="report-location" className="text-2xl font-semibold tracking-tight">{t('Location')}</h2>
              {report.location?.approximate && <p className="mt-1.5 text-sm text-muted-foreground">{t('Approximate area shown for privacy')}</p>}
              <div className="mt-5 overflow-hidden rounded-3xl border border-border/60">
                <ReportMap reports={[report]} height="380px" className="rounded-none border-0" />
              </div>
              {!report.location?.approximate && coordinates[0] !== 0 && (
                <p className="mt-3 font-mono text-xs text-muted-foreground">{coordinates[1].toFixed(5)}, {coordinates[0].toFixed(5)}</p>
              )}
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6" aria-label={t('Current status')}>
          <div className={panel}>
            <h2 className={panelTitle}>{t('Current status')}</h2>
            <dl className="mt-3 divide-y divide-border/60">
              {statusRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-sm text-muted-foreground">{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={panel}>
            <h2 className={cn(panelTitle, 'mb-5')}>{t('Progress updates')}</h2>
            <StatusTimeline history={report.statusHistory} />
          </div>

          <div role="note" className="flex gap-4 rounded-2xl border border-amber-300/50 border-l-4 border-l-amber-500 bg-amber-50/60 p-5 text-amber-900 dark:border-amber-500/20 dark:border-l-amber-500 dark:bg-amber-950/20 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden />
            <p className="text-sm leading-relaxed text-amber-900/85 dark:text-amber-200/85">{t('Community reports are unverified observations. Do not confront anyone or share personal information. For emergencies, contact the appropriate authorities directly.')}</p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-border/60 pt-14 lg:mt-28 lg:pt-20">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{t('Related reports')}</h2>
          <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
            {related.map((item) => <StaggerItem key={item.id} className="h-full"><ReportCard report={item} /></StaggerItem>)}
          </Stagger>
        </section>
      )}
    </div>
  );
}