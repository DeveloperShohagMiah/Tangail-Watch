import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FileText, Clock3, ShieldCheck, CheckCircle2, Plus, ArrowRight, Bell,
  LayoutDashboard, Activity, Zap, Sparkles, MapPin,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Progress } from '@/components/ui/progress.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { Reveal, Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { EmptyState, StatSkeleton } from '@/components/common/StateViews.jsx';
import DashboardHero from '@/components/dashboard/DashboardHero.jsx';
import StatCard from '@/components/dashboard/StatCard.jsx';
import { useGetMyStatsQuery } from '@/features/dashboard/dashboardApi.js';
import { selectCurrentUser } from '@/features/auth/authSlice.js';
import { formatDate } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import { t } from '@/utils/localization.js';

const ACTIONS = [
  { to: '/report-issue', icon: Plus, key: 'Report an issue', tone: 'bg-primary/10 text-primary' },
  { to: '/dashboard/notifications', icon: Bell, key: 'Check notifications', tone: 'bg-amber-500/10 text-amber-600' },
  { to: '/map', icon: MapPin, key: 'Explore community map', tone: 'bg-blue-500/10 text-blue-600' },
];

export default function DashboardOverviewPage() {
  const { t, formatNumber } = useLanguage();
  const user = useSelector(selectCurrentUser);
  const { data, isLoading } = useGetMyStatsQuery();
  const stats = data?.data || {};
  const total = stats.total || 0;
  const max = Math.max(1, stats.total || 0, stats.underReview || 0, stats.verified || 0, stats.resolved || 0);
  const resolution = total ? Math.round(((stats.resolved || 0) / total) * 100) : 0;
  const verifiedPct = total ? Math.round(((stats.verified || 0) / total) * 100) : 0;

  const cards = [
    { label: t('Total reports'), value: stats.total, icon: FileText, tone: 'primary' },
    { label: t('Under review'), value: stats.underReview, icon: Clock3, tone: 'amber' },
    { label: t('Verified'), value: stats.verified, icon: ShieldCheck, tone: 'blue' },
    { label: t('Resolved'), value: stats.resolved, icon: CheckCircle2, tone: 'emerald' },
  ];

  return (
    <div className="space-y-6">
      <Reveal variant="down">
        <DashboardHero
          eyebrow={t('Dashboard')}
          icon={LayoutDashboard}
          title={<>{t('Welcome back,')}{' '}<span className="text-gradient-light">{user?.name?.split(' ')[0]}</span></>}
          description={t('Here is what is happening with your reports.')}
          meta={[
            <span key="live" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> {t('Live updates')}
            </span>,
            <span key="total" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1">
              <Sparkles className="h-3 w-3" /> {formatNumber(total)} {t('Total reports').toLowerCase()}
            </span>,
          ]}
          action={
            <Button asChild className="h-12 rounded-md bg-white text-primary shadow-lg hover:bg-white/90">
              <Link to="/report-issue"><Plus className="h-4 w-4" />{t('New report')}</Link>
            </Button>
          }
        />
      </Reveal>

      <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" stagger={0.08}>
        {isLoading
          ? Array.from({ length: 4 }).map((_, index) => <StatSkeleton key={index} />)
          : cards.map((card) => (
            <StaggerItem key={card.label}>
              <StatCard {...card} share={((card.value || 0) / max) * 100} />
            </StaggerItem>
          ))}
      </Stagger>

      <Reveal delay={0.12} className="grid items-start gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b border-border/60 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary"><FileText className="h-4 w-4" /></span>
              <div>
                <CardTitle className="text-base font-extrabold">{t('Recent reports')}</CardTitle>
                <CardDescription>{t('Track your latest submissions')}</CardDescription>
              </div>
            </div>
            <Button asChild variant="ghost" size="sm" className="rounded-lg"><Link to="/dashboard/my-reports">{t('View all')}<ArrowRight className="h-4 w-4" /></Link></Button>
          </CardHeader>
          <CardContent className="pt-2">
            {isLoading ? (
              <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : stats.recent?.length ? (
              <div className="divide-y divide-border/60">
                {stats.recent.map((report) => (
                  <Link key={report.id} to={`/dashboard/my-reports/${report.id}`} className="dash-row group flex items-center gap-4 rounded-md px-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-muted/70 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary"><FileText className="h-4 w-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{report.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{formatDate(report.createdAt)} · {t(report.category?.name || 'Report')}</span>
                    </span>
                    <StatusBadge status={report.status} />
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title={t('No reports yet')}
                description={t('Your submitted reports will appear here with live status updates.')}
                action={<Button asChild size="sm"><Link to="/report-issue">{t('Submit your first report')}</Link></Button>}
              />
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="flex items-center gap-2 text-base font-extrabold"><Activity className="h-4 w-4 text-primary" />{t('Reporting activity')}</CardTitle>
              <CardDescription>{t('Resolution progress across your reports')}</CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              {isLoading ? <Skeleton className="h-28 w-full" /> : (
                <div className="flex items-center gap-5">
                  <div
                    className="relative grid h-28 w-28 shrink-0 place-items-center rounded-full"
                    style={{ background: `conic-gradient(var(--primary) ${resolution}%, color-mix(in oklab, var(--primary) 12%, transparent) 0)` }}
                  >
                    <div className="grid h-[5.5rem] w-[5.5rem] place-items-center rounded-full bg-card text-center shadow-inner">
                      <div>
                        <p className="text-xl font-extrabold tabular-nums">{formatNumber(resolution)}%</p>
                        <p className="text-[10px] font-semibold text-muted-foreground">{t('Resolved')}</p>
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 space-y-4">
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs font-semibold"><span className="text-muted-foreground">{t('Resolved')}</span><span className="tabular-nums">{formatNumber(stats.resolved || 0)} / {formatNumber(total)}</span></div>
                      <Progress value={resolution} />
                    </div>
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs font-semibold"><span className="text-muted-foreground">{t('Verified')}</span><span className="tabular-nums">{formatNumber(stats.verified || 0)}</span></div>
                      <Progress value={verifiedPct} className="[&>div]:bg-blue-500" />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="flex items-center gap-2 text-base font-extrabold"><Zap className="h-4 w-4 text-primary" />{t('Quick actions')}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 pt-4">
              {ACTIONS.map(({ to, icon: Icon, key, tone }) => (
                <Button key={key} asChild variant="outline" className="h-12 justify-start rounded-md border-border/70 px-3 hover:border-primary/30 hover:bg-primary/5">
                  <Link to={to}>
                    <span className={`grid h-7 w-7 place-items-center rounded-lg ${tone}`}><Icon className="h-3.5 w-3.5" /></span>
                    {t(key)}
                    <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                  </Link>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </Reveal>
    </div>
  );
}
