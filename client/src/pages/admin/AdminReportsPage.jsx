import * as React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Search, CheckCircle2, XCircle, ShieldCheck, Eye, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import FilterSelect from '@/components/common/FilterSelect.jsx';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/StateViews.jsx';
import { PaginationControls } from '@/components/common/PaginationControls.jsx';
import {
  useGetAdminReportsQuery,
  useApproveReportMutation,
  useRejectReportMutation,
  useVerifyReportMutation,
} from '@/features/admin/adminApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { STATUSES } from '@/lib/constants.js';
import { formatDate, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
export default function AdminReportsPage() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState('');
  const [debounced, setDebounced] = React.useState('');
  const [status, setStatus] = React.useState(searchParams.get('status') || '');
  const [category, setCategory] = React.useState('');
  const [approval, setApproval] = React.useState('');

  React.useEffect(() => {
    const timer = setTimeout(() => { setDebounced(search); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const params = { page, limit: 12 };
  if (debounced) params.search = debounced;
  if (status) params.status = status;
  if (category) params.category = category;
  if (approval) params.isApproved = approval;

  const { data, isLoading, isError, error, refetch } = useGetAdminReportsQuery(params);
  const { data: categoriesData } = useGetCategoriesQuery();
  const [approve, { isLoading: approving }] = useApproveReportMutation();
  const [reject, { isLoading: rejecting }] = useRejectReportMutation();
  const [verify, { isLoading: verifying }] = useVerifyReportMutation();
  const reports = data?.data || [];
  const meta = data?.meta;
  const busy = approving || rejecting || verifying;

  const act = async (action, id, label) => {
    try {
      await action({ id, message: '' }).unwrap();
      toast.success(label);
    } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">{t("Report management")}</h2><p className="mt-1 text-sm text-muted-foreground">{t("Review, moderate and track every submission.")}</p></div>

      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("Search reports…")} className="pl-9" />
            </div>
            <FilterSelect
              value={status}
              onValueChange={(value) => { setStatus(value); setPage(1); }}
              ariaLabel={t('Status filter')}
              options={[
                { value: '', label: t('All statuses') },
                ...STATUSES.map((item) => ({ value: item.value, label: item.label })),
              ]}
            />
            <FilterSelect
              value={category}
              onValueChange={(value) => { setCategory(value); setPage(1); }}
              ariaLabel={t('Category filter')}
              options={[
                { value: '', label: t('All categories') },
                ...(categoriesData?.data || []).filter((c) => !c.parentCategory).map((item) => ({ value: item.id, label: item.name })),
              ]}
            />
            <FilterSelect
              value={approval}
              onValueChange={(value) => { setApproval(value); setPage(1); }}
              ariaLabel={t('Approval filter')}
              options={[
                { value: '', label: t('All reports') },
                { value: 'false', label: t('Not approved') },
                { value: 'true', label: t('Approved') },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        {isLoading ? <TableSkeleton rows={8} columns={6} /> : isError ? (
          <CardContent className="p-5"><ErrorState message={errorMessage(error)} onRetry={() => refetch()} /></CardContent>
        ) : reports.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("Report")}</TableHead>
                  <TableHead>{t("Category")}</TableHead>
                  <TableHead>{t("Reporter")}</TableHead>
                  <TableHead>{t("Status")}</TableHead>
                  <TableHead>{t("Submitted")}</TableHead>
                  <TableHead className="text-right">{t("Actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="max-w-sm">
                      <Link to={`/admin/reports/${report.id}`} className="line-clamp-2 font-medium hover:text-primary">{report.title}</Link>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {!report.isApproved && <Badge variant="warning" className="text-[10px]">{t("Not public")}</Badge>}
                        {report.isSensitive && <Badge variant="destructive" className="text-[10px]">{t("Sensitive")}</Badge>}
                        {report.isDraft && <Badge variant="secondary" className="text-[10px]">{t("Draft")}</Badge>}
                        {report.abuseReports?.length > 0 && <Badge variant="destructive" className="text-[10px]">{report.abuseReports.length} flags</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{report.category?.name || '—'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{report.submittedBy?.name || '—'}</TableCell>
                    <TableCell><StatusBadge status={report.status} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(report.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={t("Actions")}><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link to={`/admin/reports/${report.id}`}><Eye className="h-4 w-4" />{t("Open details")}</Link></DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem disabled={busy} onClick={() => act(approve, report.id, t("Report approved"))}><CheckCircle2 className="h-4 w-4" />{t("Approve & publish")}</DropdownMenuItem>
                          <DropdownMenuItem disabled={busy} onClick={() => act(verify, report.id, t("Report verified"))}><ShieldCheck className="h-4 w-4" />{t("Mark verified")}</DropdownMenuItem>
                          <DropdownMenuItem disabled={busy} onClick={() => act(reject, report.id, t("Report rejected"))} className="text-destructive"><XCircle className="h-4 w-4" />{t("Reject")}</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="border-t p-4"><PaginationControls meta={meta} onPageChange={setPage} /></div>
          </>
        ) : (
          <CardContent className="p-5"><EmptyState title={t("No reports found")} description={t("Try adjusting your filters.")} /></CardContent>
        )}
      </Card>
    </div>
  );
}
