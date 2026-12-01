import { Link } from 'react-router-dom';
import {
  FileText, Clock3, ShieldCheck, CheckCircle2, Users, ArrowRight, AlertCircle,
  LayoutDashboard, BarChart3, Sparkles, ClipboardList,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { EmptyState, StatSkeleton } from '@/components/common/StateViews.jsx';
import { Reveal } from '@/components/common/Reveal.jsx';
import DashboardHero from '@/components/dashboard/DashboardHero.jsx';
import StatCard from '@/components/dashboard/StatCard.jsx';
import { useGetAdminStatsQuery } from '@/features/admin/adminApi.js';
import { formatDate } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';

function BarChart({ data, title, emptyText = 'No data yet', icon: Icon = BarChart3 }) {
  const { t } = useLanguage();
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center gap-3 space-y-0 border-b border-border/60 pb-4">
        <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
        <div>
          <CardTitle className="text-base font-extrabold">{title}</CardTitle>
          <CardDescription>{t('Distribution across the platform')}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        {data.length ? (
          <div className="space-y-3.5">
            {data.slice(0, 6).map((item) => (
              <div key={item.name} className="grid grid-cols-[100px_1fr_40px] items-center gap-3 text-sm sm:grid-cols-[130px_1fr_40px]">
                <span className="truncate font-semibold text-muted-foreground" title={t(item.name)}>{t(item.name)}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted/70">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary/50 to-primary transition-all duration-700"
                    style={{ width: `${Math.max(4, (item.value / max) * 100)}%` }}
                  />
                </div>
                <span className="text-right font-extrabold tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        ) : <p className="py-10 text-center text-sm text-muted-foreground">{t(emptyText)}</p>}
      </CardContent>
    </Card>
  );
}

export default function AdminOverviewPage() {
  const { t, formatNumber } = useLanguage();
  const { data, isLoading } = useGetAdminStatsQuery();
  const stats = data?.data || {};
  const max = Math.max(1, stats.total || 0, stats.pending || 0, stats.verified || 0, stats.resolved || 0);

  const cards = [
    { label: t('Total submissions'), value: stats.total, icon: FileText, tone: 'primary' },
    { label: t('Pending moderation'), value: stats.pending, icon: Clock3, tone: 'amber' },
    { label: t('Verified reports'), value: stats.verified, icon: ShieldCheck, tone: 'blue' },
    { label: t('Resolved'), value: stats.resolved, icon: CheckCircle2, tone: 'emerald' },
  ];

  return (
    <div className="space-y-6">
      <Reveal variant="down">
        <DashboardHero
          eyebrow={t('Admin console')}
          icon={LayoutDashboard}
          title={t('Platform overview')}
          description={t('Real-time statistics from the platform database.')}
          meta={[
            <span key="users" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1"><Users className="h-3 w-3" />{formatNumber(stats.users ?? 0)} {t('Registered users').toLowerCase()}</span>,
            <span key="live" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />{t('Live updates')}</span>,
          ]}
          action={
            <Button asChild className="h-12 rounded-md bg-white text-primary shadow-lg hover:bg-white/90">
              <Link to="/admin/reports"><ClipboardList className="h-4 w-4" />{t('Review queue')}</Link>
            </Button>
          }
        />
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
          : cards.map((card) => <StatCard key={card.label} {...card} share={((card.value || 0) / max) * 100} />)}
      </div>

      {stats.pending > 0 && (
        <Card className="overflow-hidden border-amber-300/60 bg-gradient-to-r from-amber-50/90 to-card">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-11 place-items-center rounded-md bg-amber-500/15 text-amber-700"><AlertCircle className="h-5 w-5" /></span>
              <div>
                <p className="text-sm font-extrabold">{formatNumber(stats.pending)} {stats.pending === 1 ? t('report found') : t('reports found')} {t('awaiting review').toLowerCase()}</p>
                <p className="text-xs text-muted-foreground">{t('Nothing is public until a moderator approves it.')}</p>
              </div>
            </div>
            <Button asChild size="sm" className="rounded-lg"><Link to="/admin/reports?status=submitted">{t('Review now')}</Link></Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {isLoading
          ? <Skeleton className="h-72 w-full" />
          : <BarChart data={stats.byCategory || []} title={t('Reports by category')} icon={FileText} />}
        {isLoading
          ? <Skeleton className="h-72 w-full" />
          : <BarChart data={stats.byUpazila || []} title={t('Reports by upazila')} icon={BarChart3} />}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b border-border/60 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary"><FileText className="h-4 w-4" /></span>
              <div>
                <CardTitle className="text-base font-extrabold">{t('Recent submissions')}</CardTitle>
                <CardDescription>{t('Latest activity across the platform')}</CardDescription>
              </div>
            </div>
            <Button asChild variant="ghost" size="sm" className="rounded-lg"><Link to="/admin/reports">{t('View all')}</Link></Button>
          </CardHeader>
          <CardContent className="pt-2">
            {isLoading ? <Skeleton className="h-40 w-full" /> : stats.recent?.length ? (
              <TablePreview reports={stats.recent} />
            ) : (
              <EmptyState title={t('No submissions yet')} description={t('New reports will appear here as citizens submit them.')} />
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-extrabold"><Sparkles className="h-4 w-4 text-primary" />{t('Status breakdown')}</CardTitle>
            <CardDescription>{t('All non-draft submissions')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {isLoading ? <Skeleton className="h-40 w-full" /> : Object.entries(stats.byStatus || {}).length ? (
              Object.entries(stats.byStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between gap-3 rounded-md border border-border/60 bg-muted/25 px-3 py-2.5">
                  <StatusBadge status={status} />
                  <span className="text-sm font-extrabold tabular-nums">{formatNumber(count)}</span>
                </div>
              ))
            ) : <p className="py-8 text-center text-sm text-muted-foreground">{t('No data yet')}</p>}
            <div className="flex items-center justify-between rounded-md bg-primary/5 px-3 py-3 text-sm">
              <span className="flex items-center gap-2 font-semibold text-muted-foreground"><Users className="h-4 w-4" />{t('Registered users')}</span>
              <Badge className="font-extrabold">{formatNumber(stats.users ?? 0)}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function TablePreview({ reports }) {
  const { t } = useLanguage();
  return (
    <div className="divide-y divide-border/60">
      {reports.map((report) => (
        <Link key={report.id} to={`/admin/reports/${report.id}`} className="dash-row group flex items-center gap-3 rounded-md px-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-muted/70 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary"><FileText className="h-4 w-4" /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold">{report.title}</span>
            <span className="block truncate text-xs text-muted-foreground">{report.submittedBy?.name || t('Citizen')} · {formatDate(report.createdAt)}</span>
          </span>
          <Badge variant="outline" className="hidden rounded-lg font-semibold sm:inline-flex">{report.category ? t(report.category.name) : '—'}</Badge>
          <StatusBadge status={report.status} />
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
        </Link>
      ))}
    </div>
  );
}
