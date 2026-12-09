import * as React from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, FileText, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/StateViews.jsx';
import FilterSelect from '@/components/common/FilterSelect.jsx';
import { PaginationControls } from '@/components/common/PaginationControls.jsx';
import { useGetMyReportsQuery } from '@/features/reports/reportsApi.js';
import { STATUSES } from '@/lib/constants.js';
import { formatDate, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader.jsx';
export default function MyReportsPage() {
  const { t } = useLanguage();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState('');
  const [debounced, setDebounced] = React.useState('');

  React.useEffect(() => {
    const timer = setTimeout(() => { setDebounced(search); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const params = { page, limit: 10 };
  if (debounced) params.search = debounced;
  if (status) params.status = status;

  const { data, isLoading, isError, error, refetch } = useGetMyReportsQuery(params);
  const reports = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={t('My reports')}
        description={t('Track every report you have submitted.')}
        icon={FileText}
        action={<Button asChild className="rounded-md"><Link to="/report-issue"><Plus className="h-4 w-4" />{t('New report')}</Link></Button>}
      />

      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-[1fr_220px] sm:p-5">
          <div className="space-y-2">
            <label className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground" htmlFor="my-reports-search">{t('Search')}</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="my-reports-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search your reports…')} className="pl-9" />
            </div>
          </div>
          <FilterSelect
            id="my-reports-status"
            label={t('Status')}
            icon={FileText}
            value={status}
            onValueChange={(value) => { setStatus(value); setPage(1); }}
            ariaLabel={t('Filter by status')}
            options={[
              { value: '', label: t('All statuses') },
              ...STATUSES.map((item) => ({ value: item.value, label: t(item.label) })),
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={6} columns={5} />
        ) : isError ? (
          <CardContent className="p-5"><ErrorState message={errorMessage(error)} onRetry={() => refetch()} /></CardContent>
        ) : reports.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("Report")}</TableHead>
                  <TableHead>{t("Category")}</TableHead>
                  <TableHead>{t("Status")}</TableHead>
                  <TableHead>{t("Submitted")}</TableHead>
                  <TableHead className="text-right">{t("Open")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="max-w-md">
                      <Link to={`/dashboard/my-reports/${report.id}`} className="line-clamp-2 font-medium hover:text-primary">{report.title}</Link>
                      {(report.isDraft || report.visibility === 'private') && (
                        <span className="mt-1 block text-xs text-muted-foreground">{t(report.isDraft ? 'Draft' : 'Private / draft')}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{report.category ? t(report.category.name) : '—'}</TableCell>
                    <TableCell><StatusBadge status={report.status} /></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(report.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="icon"><Link to={`/dashboard/my-reports/${report.id}`} aria-label={t("Open report")}><ArrowUpRight className="h-4 w-4" /></Link></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="border-t p-4"><PaginationControls meta={meta} onPageChange={setPage} /></div>
          </>
        ) : (
          <CardContent className="p-5">
            <EmptyState
              icon={FileText}
              title={debounced || status ? t("No matching reports") : t("You have not submitted any reports yet")}
              description={t("Reports you submit will appear here with their moderation status and progress updates.")}
              action={<Button asChild><Link to="/report-issue">{t("Submit a report")}</Link></Button>}
            />
          </CardContent>
        )}
      </Card>
    </div>
  );
}
