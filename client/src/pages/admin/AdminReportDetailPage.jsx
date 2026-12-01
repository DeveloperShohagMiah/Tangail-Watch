import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from '@/lib/toast.jsx';
import { ArrowLeft, CheckCircle2, ShieldCheck, XCircle, Save, Trash2, Lock, Camera, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog.jsx';
import { Form } from '@/components/ui/form.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { FormSelect } from '@/components/forms/FormSelect.jsx';
import { FormTextarea } from '@/components/forms/FormTextarea.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { ErrorState } from '@/components/common/StateViews.jsx';
import { StatusTimeline } from '@/components/reports/StatusTimeline.jsx';
import { PhotoGallery } from '@/components/reports/PhotoGallery.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import {
  useGetAdminReportQuery,
  useUpdateReportStatusMutation,
  useAddModerationNoteMutation,
  useDeleteAdminReportMutation,
} from '@/features/admin/adminApi.js';
import { createStatusUpdateSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { STATUSES, PRIORITIES, UPZILAS } from '@/lib/constants.js';
import { formatDateTime, formatDate, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
export default function AdminReportDetailPage() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useGetAdminReportQuery(id);
  const [updateStatus, { isLoading: updating }] = useUpdateReportStatusMutation();
  const [addNote, { isLoading: noting }] = useAddModerationNoteMutation();
  const [deleteReport, { isLoading: deleting }] = useDeleteAdminReportMutation();
  const report = data?.data?.report;

  const statusForm = useForm({
    resolver: useZodResolver(createStatusUpdateSchema),
    defaultValues: { status: report?.status || 'under_review', message: '', note: '' },
  });
  React.useEffect(() => {
    if (report) statusForm.reset({ status: report.status, message: '', note: '' });
  }, [report?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const noteForm = useForm({ defaultValues: { note: '' } });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-72 w-full" /></div>;
  if (isError || !report) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  const onStatus = async (values) => {
    try {
      await updateStatus({ id, ...values }).unwrap();
      toast.success(`Status updated to ${values.status.replaceAll('_', ' ')}`);
      statusForm.reset({ status: values.status, message: '', note: '' });
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const quick = async (status) => {
    try {
      await updateStatus({ id, status, message: status === 'verified' ? 'Moderators have verified this report.' : '' }).unwrap();
      toast.success(`Report marked ${status.replaceAll('_', ' ')}`);
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const onNote = async ({ note }) => {
    if (!note?.trim()) return;
    try {
      await addNote({ id, note }).unwrap();
      noteForm.reset();
      toast.success(t("Internal note added"));
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const onDelete = async () => {
    try {
      await deleteReport(id).unwrap();
      toast.success(t("Report deleted"));
      navigate('/admin/reports');
    } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm"><Link to="/admin/reports"><ArrowLeft className="h-4 w-4" />{t("All reports")}</Link></Button>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" disabled={updating} onClick={() => quick('verified')}><ShieldCheck className="h-4 w-4" />{t("Verify")}</Button>
          <Button variant="outline" size="sm" disabled={updating} onClick={() => quick('under_review')}><CheckCircle2 className="h-4 w-4" />{t("Approve")}</Button>
          <Button variant="outline" size="sm" disabled={updating} className="text-destructive" onClick={() => quick('rejected')}><XCircle className="h-4 w-4" />{t("Reject")}</Button>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="destructive" size="sm"><Trash2 className="h-4 w-4" />{t("Delete")}</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>{t("Delete this report permanently?")}</AlertDialogTitle><AlertDialogDescription>{t("This also removes related notifications and uploaded images. This cannot be undone.")}</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>{t("Cancel")}</AlertDialogCancel><AlertDialogAction onClick={onDelete} disabled={deleting} className="bg-destructive">{t("Delete report")}</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          <StatusBadge status={report.status} />
          <Badge variant="secondary">{report.category?.name || '—'}</Badge>
          <Badge variant={report.isApproved ? 'success' : 'warning'}>{report.isApproved ? 'Public' : t("Not public")}</Badge>
          {report.isSensitive && <Badge variant="destructive"><Lock className="mr-1 h-3 w-3" />{t("Sensitive")}</Badge>}
          {report.isDraft && <Badge variant="outline">{t("Draft")}</Badge>}
          {report.isSample && <Badge className="bg-amber-100 text-amber-900">{t("Sample data")}</Badge>}
        </div>
        <h2 className="text-2xl font-bold tracking-tight">{report.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">By {report.submittedBy?.name || t("Unknown")} ({report.submittedBy?.email || '—'}) · {formatDateTime(report.createdAt)}</p>
      </div>

      {report.abuseReports?.length > 0 && (
        <Alert variant="destructive"><AlertTitle>{report.abuseReports.length} community flag{report.abuseReports.length === 1 ? '' : 's'}</AlertTitle><AlertDescription>{t("Please review the content and decide whether it should remain public.")}</AlertDescription></Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">{t("Report content")}</CardTitle></CardHeader>
            <CardContent className="whitespace-pre-line text-sm leading-7">{report.description}</CardContent>
          </Card>
          {report.images?.length > 0 && <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Camera className="h-4 w-4" />{t("Photos")}</CardTitle></CardHeader><CardContent><PhotoGallery images={report.images} /></CardContent></Card>}
          <Card>
            <CardHeader><CardTitle className="text-base">{t("Location & metadata")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div><p className="text-muted-foreground">{t("Upazila")}</p><p className="font-medium">{report.upazila || '—'}</p></div>
                <div><p className="text-muted-foreground">{t("Union / Ward")}</p><p className="font-medium">{report.unionOrWard || '—'}</p></div>
                <div><p className="text-muted-foreground">{t("Locality")}</p><p className="font-medium">{report.locality || '—'}</p></div>
                <div><p className="text-muted-foreground">{t("Priority")}</p><p className="font-medium capitalize">{t(report.priority)}</p></div>
                <div><p className="text-muted-foreground">{t("Observed")}</p><p className="font-medium">{formatDate(report.dateObserved)}</p></div>
                <div><p className="text-muted-foreground">{t("Visibility")}</p><p className="font-medium capitalize">{report.visibility}</p></div>
              </div>
              <Separator />
              <div className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4" /> {report.location?.coordinates?.[1]?.toFixed(5)}, {report.location?.coordinates?.[0]?.toFixed(5)}</div>
              {report.location?.coordinates && <ReportMap reports={[report]} height="260px" />}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">{t("Complete status history")}</CardTitle><CardDescription>{t("Private notes are only visible to staff.")}</CardDescription></CardHeader>
            <CardContent className="space-y-5">
              <StatusTimeline history={report.statusHistory} />
              {(report.statusHistory || []).filter((entry) => entry.note).map((entry, index) => (
                <div key={index} className="rounded-lg border border-amber-300/50 bg-amber-50 p-3 text-sm dark:bg-amber-950/20">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300"><Lock className="h-3 w-3" /> Internal note · {formatDateTime(entry.changedAt)}</p>
                  <p className="mt-1 text-muted-foreground">{entry.note}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">{t("Update status")}</CardTitle><CardDescription>{t("Changes notify the reporter and update the public timeline.")}</CardDescription></CardHeader>
            <CardContent>
              <Form {...statusForm}>
                <form onSubmit={statusForm.handleSubmit(onStatus)} className="space-y-4">
                  <FormSelect control={statusForm.control} name="status" label={t("New status")} options={STATUSES.map((s) => ({ value: s.value, label: t(s.label) }))} required />
                  <FormTextarea control={statusForm.control} name="message" label={t("Public update message")} placeholder={t("Optional message shown to the reporter and public timeline")} rows={3} />
                  <FormTextarea control={statusForm.control} name="note" label={t("Internal note (private)")} placeholder={t("Only staff can see this")} rows={3} />
                  <Button type="submit" className="w-full" disabled={updating}>{updating ? t("Updating…") : t("Apply status update")}</Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Lock className="h-4 w-4" />{t("Moderation notes")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Form {...noteForm}>
                <form onSubmit={noteForm.handleSubmit(onNote)} className="space-y-3">
                  <FormTextarea control={noteForm.control} name="note" label={t("Add a private note")} placeholder={t("Internal context for other moderators")} rows={3} />
                  <Button type="submit" variant="outline" className="w-full" disabled={noting}><Save className="h-4 w-4" /> {noting ? 'Saving…' : t("Add note")}</Button>
                </form>
              </Form>
              <Separator />
              {report.moderationNotes?.length ? (
                <div className="space-y-3">
                  {[...report.moderationNotes].reverse().map((note) => (
                    <div key={note._id || note.createdAt} className="rounded-lg bg-muted/50 p-3 text-sm">
                      <p className="text-xs text-muted-foreground">{note.author?.name || t("Staff")} · {formatDateTime(note.createdAt)}</p>
                      <p className="mt-1">{note.note}</p>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-muted-foreground">{t("No internal notes yet.")}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">{t("Verification")}</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">{t("Status")}</span><span>{report.verification?.isVerified ? t("Verified") : t("Not verified")}</span></div>
              {report.verification?.verifiedAt && <div className="flex justify-between"><span className="text-muted-foreground">At</span><span>{formatDateTime(report.verification.verifiedAt)}</span></div>}
              {report.verification?.note && <p className="pt-2 text-muted-foreground">{report.verification.note}</p>}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
