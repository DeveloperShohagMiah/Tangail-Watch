import * as React from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from '@/lib/toast.jsx';
import { ArrowLeft, MapPin, CalendarDays, ExternalLink, ShieldCheck, Pencil, Send } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { Alert, AlertDescription } from '@/components/ui/alert.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { ErrorState } from '@/components/common/StateViews.jsx';
import { StatusTimeline } from '@/components/reports/StatusTimeline.jsx';
import { PhotoGallery } from '@/components/reports/PhotoGallery.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import { useGetReportQuery, useSubmitDraftMutation } from '@/features/reports/reportsApi.js';
import { formatDate, errorMessage } from '@/lib/utils.js';
import FilterSelect from '@/components/common/FilterSelect.jsx';

import { useLanguage } from '@/hooks/useLanguage.js';
export default function MyReportDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams();
  const { data, isLoading, isError, error, refetch } = useGetReportQuery(id);
  const report = data?.data?.report;
  const [visibility, setVisibility] = React.useState(report?.isSensitive ? 'restricted' : 'public');
  const [submitDraft, { isLoading: isSubmitting }] = useSubmitDraftMutation();

  React.useEffect(() => {
    if (report?.isSensitive) setVisibility('restricted');
  }, [report?.isSensitive]);

  const onSubmitDraft = async () => {
    try {
      await submitDraft({ id, payload: { visibility } }).unwrap();
      toast.success(t('Draft submitted for review'));
      refetch();
    } catch (submitError) {
      toast.error(errorMessage(submitError));
    }
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-64 w-full" /></div>;
  if (isError || !report) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm"><Link to="/dashboard/my-reports"><ArrowLeft className="h-4 w-4" />{t("My reports")}</Link></Button>
        {report.isApproved && report.visibility === 'public' && (
          <Button asChild variant="outline" size="sm"><Link to={`/reports/${report.id}`}>{t("View public page")}<ExternalLink className="h-4 w-4" /></Link></Button>
        )}
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={report.status} />
          <Badge variant="secondary">{t(report.category?.name || 'Report')}</Badge>
          {report.visibility !== 'public' && <Badge variant="outline" className="capitalize">{report.visibility}</Badge>}
          {report.isDraft && <Badge variant="warning">{t("Draft")}</Badge>}
          {report.verification?.isVerified && <Badge variant="success"><ShieldCheck className="mr-1 h-3 w-3" />{t("Verified")}</Badge>}
        </div>
        <h2 className="text-2xl font-bold tracking-tight">{report.title}</h2>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {formatDate(report.createdAt)}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {[report.locality, report.upazila && t(report.upazila)].filter(Boolean).join(', ') || t('No location details')}</span>
        </div>
      </div>

      {report.isDraft ? (
        <Alert variant="warning">
          <AlertDescription>{t('This is a draft. Only you and moderators can see it. It will not be published until you submit it for review.')}</AlertDescription>
        </Alert>
      ) : !report.isApproved && (
        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertDescription>{t("Your report is awaiting moderator review. It becomes public only after approval.")}</AlertDescription>
        </Alert>
      )}

      {report.isDraft && (
        <Card>
          <CardHeader><CardTitle className="text-base">{t('Finish your draft')}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground" htmlFor="draft-visibility">{t('Visibility after approval')}</label>
              <FilterSelect
                id="draft-visibility"
                value={visibility}
                onValueChange={setVisibility}
                ariaLabel={t('Visibility after approval')}
                options={[
                  ...(report.isSensitive ? [] : [{ value: 'public', label: t('Public — visible to everyone after approval') }]),
                  { value: 'restricted', label: t('Restricted — authorised reviewers only') },
                  { value: 'private', label: t('Private — only you and administrators') },
                ]}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <Link to={`/report-issue?draft=${report.id}`}><Pencil className="mr-1 h-4 w-4" />{t('Continue editing')}</Link>
              </Button>
              <Button size="sm" onClick={onSubmitDraft} disabled={isSubmitting}>
                <Send className="mr-1 h-4 w-4" />{isSubmitting ? t('Submitting…') : t('Submit for review')}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">{t("Your description")}</CardTitle></CardHeader>
            <CardContent><p className="whitespace-pre-line text-sm leading-7">{report.description}</p></CardContent>
          </Card>
          {report.images?.length > 0 && (
            <Card><CardHeader><CardTitle className="text-base">{t("Photos")}</CardTitle></CardHeader><CardContent><PhotoGallery images={report.images} /></CardContent></Card>
          )}
          {report.location?.coordinates && (
            <Card><CardHeader><CardTitle className="text-base">{t("Location")}</CardTitle></CardHeader><CardContent><ReportMap reports={[report]} height="280px" /></CardContent></Card>
          )}
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">{t("Status history")}</CardTitle></CardHeader>
            <CardContent><StatusTimeline history={report.statusHistory} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">{t("Details")}</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">{t("Priority")}</span><span className="capitalize">{report.priority}</span></div>
              <Separator />
              <div className="flex justify-between"><span className="text-muted-foreground">{t("Observed")}</span><span>{formatDate(report.dateObserved)}</span></div>
              <Separator />
              <div className="flex justify-between"><span className="text-muted-foreground">{t("Visibility")}</span><span className="capitalize">{report.visibility}</span></div>
              {report.resolution?.note && <><Separator /><div><p className="mb-1 text-muted-foreground">{t("Resolution")}</p><p>{report.resolution.note}</p></div></>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
