import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Crosshair,
  Layers3,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { EmptyState, ErrorState } from '@/components/common/StateViews.jsx';
import { Reveal, Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { SectionHeading } from '@/components/common/SectionHeading.jsx';
import FilterSelect from '@/components/common/FilterSelect.jsx';
import { useGetReportsQuery } from '@/features/reports/reportsApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { PUBLIC_STATUS_OPTIONS, UPZILAS } from '@/lib/constants.js';
import { CategoryIcon, cn, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';

const FILTER_KEYS = ['search', 'category', 'status', 'upazila'];
const ACTIVE_STATUSES = new Set(['under_review', 'verified', 'forwarded', 'in_progress']);

function Metric({ icon, label, value, tone }) {
  return (
    <div className="premium-card flex items-center gap-3 rounded-2xl p-3.5 sm:p-4">
      <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', tone)}>
        {React.createElement(icon, { className: 'h-[18px] w-[18px]', 'aria-hidden': true })}
      </span>
      <div className="min-w-0">
        <p className="text-xl font-extrabold leading-none tracking-tight tabular-nums sm:text-2xl">{value}</p>
        <p className="mt-1.5 truncate text-[11px] font-medium text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function ReportListItem({ report, selected, onSelect, formatDate, t }) {
  return (
    <Link
      to={`/reports/${report.id}`}
      id={`map-report-${report.id}`}
      onClick={() => onSelect(report.id)}
      className={cn(
        'group relative block overflow-hidden rounded-2xl border p-3.5 transition-all duration-300',
        selected
          ? 'border-primary/50 bg-primary/[0.04] shadow-[0_12px_30px_-20px_rgba(5,110,75,0.65)]'
          : 'border-border/60 bg-card/80 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md',
      )}
    >
      <span className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-primary/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10">
          <CategoryIcon name={report.category?.icon} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={cn('line-clamp-2 text-sm font-bold leading-snug transition-colors group-hover:text-primary', selected && 'text-primary')}>
              {report.title}
            </p>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <StatusBadge status={report.status} className="text-[10px]" />
            {report.category?.name && <Badge variant="secondary" className="text-[10px]">{report.category.name}</Badge>}
            {report.location?.approximate && <Badge variant="outline" className="text-[10px]">{t('Masked')}</Badge>}
          </div>
          <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" /> {report.upazila || t('Tangail')} · {formatDate(report.createdAt)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default function MapPage() {
  const { t, formatDate, formatNumber } = useLanguage();
  const [filters, setFilters] = React.useState({ search: '', category: '', status: '', upazila: '' });
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [showFilters, setShowFilters] = React.useState(false);
  const [view, setView] = React.useState('map');
  const [selectedId, setSelectedId] = React.useState(null);
  const [resetKey, setResetKey] = React.useState(0);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const params = { limit: 200, sort: '-createdAt' };
  if (debouncedSearch) params.search = debouncedSearch;
  if (filters.category) params.category = filters.category;
  if (filters.status) params.status = filters.status;
  if (filters.upazila) params.upazila = filters.upazila;

  const { data, isLoading, isError, error, refetch } = useGetReportsQuery(params);
  const { data: categoriesData } = useGetCategoriesQuery();
  const categories = (categoriesData?.data || []).filter((category) => !category.parentCategory);
  const reports = React.useMemo(() => data?.data || [], [data]);

  // Keep the array stable so the map does not refit on every render.
  const mappedReports = React.useMemo(
    () => reports.filter((report) => Array.isArray(report.location?.coordinates) && report.location.coordinates.length === 2),
    [reports],
  );

  const counts = React.useMemo(() => {
    const resolved = reports.filter((report) => report.status === 'resolved').length;
    const active = reports.filter((report) => ACTIVE_STATUSES.has(report.status)).length;
    const rejected = reports.filter((report) => report.status === 'rejected').length;
    return {
      resolved,
      active,
      rejected,
      other: Math.max(0, reports.length - resolved - active - rejected),
      upazilas: new Set(reports.map((report) => report.upazila).filter(Boolean)).size,
    };
  }, [reports]);

  const activeFilters = FILTER_KEYS.filter((key) => filters[key]);

  const update = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const clearFilters = () => {
    setFilters({ search: '', category: '', status: '', upazila: '' });
    setDebouncedSearch('');
    setShowFilters(false);
  };

  const filterLabel = (key) => {
    const value = filters[key];
    if (key === 'search') return `${t('Search')}: ${value}`;
    if (key === 'category') return categories.find((category) => category.id === value)?.name || value;
    if (key === 'status') return t(PUBLIC_STATUS_OPTIONS.find((status) => status.value === value)?.label || value);
    return value;
  };

  const resetView = () => {
    setSelectedId(null);
    setResetKey((key) => key + 1);
  };

  const metrics = [
    { label: t('Mapped reports'), value: formatNumber(mappedReports.length), icon: MapPin, tone: 'bg-primary/10 text-primary' },
    { label: t('Resolved'), value: formatNumber(counts.resolved), icon: CheckCircle2, tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
    { label: t('In progress'), value: formatNumber(counts.active), icon: Activity, tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
    { label: t('Upazilas covered'), value: formatNumber(counts.upazilas), icon: Layers3, tone: 'bg-sky-500/10 text-sky-600 dark:text-sky-400' },
  ];

  const segments = [
    { label: t('Resolved'), count: counts.resolved, color: 'bg-emerald-500' },
    { label: t('In progress'), count: counts.active, color: 'bg-amber-500' },
    { label: t('Submitted'), count: counts.other, color: 'bg-slate-400' },
    { label: t('Rejected'), count: counts.rejected, color: 'bg-rose-500' },
  ];

  const list = (items) => (
    <Stagger className="space-y-3">
      {items.map((report) => (
        <StaggerItem key={report.id}>
          <ReportListItem report={report} selected={report.id === selectedId} onSelect={setSelectedId} formatDate={formatDate} t={t} />
        </StaggerItem>
      ))}
    </Stagger>
  );

  return (
    <div className="relative isolate overflow-hidden">
      <div className="grid-pattern pointer-events-none absolute inset-0 -z-20 opacity-40" />
      <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 animate-float rounded-full bg-primary/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 top-48 -z-10 h-96 w-96 animate-float-slow rounded-full bg-gold/10 blur-[100px]" />

      <div className="container-page py-10 lg:py-14">
        <SectionHeading
          eyebrow={t('Explore Tangail')}
          title={<>{t('Every report has a')}{' '}<span className="text-gradient">{t('place')}</span></>}
          description={t('See where approved community reports are located. Sensitive reports show only an approximate area.')}
          action={
            <Button asChild className="rounded-full">
              <Link to="/report-issue">{t('Report an issue')}<ArrowUpRight /></Link>
            </Button>
          }
        />

        {/* Live snapshot */}
        <Reveal variant="up" delay={0.05}>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {metrics.map((metric) => <Metric key={metric.label} {...metric} />)}
          </div>
        </Reveal>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* ------------------------------ Map panel ----------------------------- */}
          <Reveal variant="scale" delay={0.1} className="min-w-0">
            <div className="relative rounded-[1.75rem] border border-border/60 bg-card/70 p-2.5 premium-shadow sm:p-3">
              <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" />

              {/* Floating command bar */}
              <div className="relative z-[500] mb-2.5 rounded-2xl border border-border/60 bg-card/85 p-2.5 shadow-[0_18px_44px_-28px_rgba(6,78,59,0.6)] backdrop-blur-xl sm:absolute sm:left-4 sm:right-[4.75rem] sm:top-4 sm:mb-0">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={filters.search}
                      onChange={(event) => update('search', event.target.value)}
                      placeholder={t('Search reports…')}
                      className="h-11 rounded-xl border-transparent bg-muted/70 pl-10 pr-9 focus-visible:bg-card"
                    />
                    {filters.search && (
                      <button
                        type="button"
                        aria-label={t('Clear')}
                        onClick={() => update('search', '')}
                        className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowFilters((shown) => !shown)}
                    className={cn(
                      'inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition sm:hidden',
                      activeFilters.length ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted/60 text-foreground',
                    )}
                  >
                    <SlidersHorizontal className="h-4 w-4" /> {t('Filters')}
                    {activeFilters.length > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{activeFilters.length}</span>}
                  </button>

                  <div className={cn('grid grid-cols-2 gap-2 sm:flex sm:gap-2', !showFilters && 'hidden sm:flex')}>
                    <FilterSelect
                      className="w-full sm:w-40"
                      value={filters.category}
                      onValueChange={(value) => update('category', value)}
                      ariaLabel={t('Filter by category')}
                      options={[
                        { value: '', label: t('All categories') },
                        ...categories.map((category) => ({ value: category.id, label: category.name })),
                      ]}
                    />
                    <FilterSelect
                      className="w-full sm:w-36"
                      value={filters.status}
                      onValueChange={(value) => update('status', value)}
                      ariaLabel={t('Filter by status')}
                      options={[
                        { value: '', label: t('Any status') },
                        ...PUBLIC_STATUS_OPTIONS.map((status) => ({ value: status.value, label: status.label })),
                      ]}
                    />
                    <FilterSelect
                      className="col-span-2 w-full sm:col-span-1 sm:w-36"
                      value={filters.upazila}
                      onValueChange={(value) => update('upazila', value)}
                      ariaLabel={t('Filter by upazila')}
                      options={[
                        { value: '', label: t('All upazilas') },
                        ...UPZILAS.map((upazila) => ({ value: upazila, label: upazila })),
                      ]}
                    />
                  </div>
                </div>

                {activeFilters.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2.5">
                    {activeFilters.map((key) => (
                      <button
                        type="button"
                        key={key}
                        onClick={() => update(key, '')}
                        className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:bg-primary/20"
                      >
                        {filterLabel(key)} <X className="h-3 w-3" />
                      </button>
                    ))}
                    <button type="button" onClick={clearFilters} className="ml-auto text-[11px] font-bold text-muted-foreground transition hover:text-primary">
                      {t('Clear all')}
                    </button>
                  </div>
                )}
              </div>

              {/* Map surface */}
              <div className={cn('relative h-[520px] overflow-hidden rounded-[1.35rem] sm:h-[560px] lg:h-[620px]', view === 'list' && 'hidden lg:block')}>
                {isLoading ? (
                  <Skeleton className="h-full w-full rounded-[1.35rem]" />
                ) : (
                  <ReportMap
                    reports={mappedReports}
                    height="100%"
                    className="rounded-none border-0"
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    resetKey={resetKey}
                  />
                )}

                {/* Top-right controls */}
                <div className="absolute right-3 top-3 z-[500] flex items-center gap-2 sm:right-4 sm:top-4">
                  <div className="flex rounded-xl border border-border/60 bg-card/90 p-1 shadow-sm backdrop-blur-xl lg:hidden">
                    <button
                      type="button"
                      onClick={() => setView('map')}
                      aria-label={t('Map')}
                      className={cn('grid h-8 w-9 place-items-center rounded-lg transition', view === 'map' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-primary')}
                    >
                      <MapIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('list')}
                      aria-label={t('List')}
                      className={cn('grid h-8 w-9 place-items-center rounded-lg transition', view === 'list' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-primary')}
                    >
                      <List className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={resetView}
                    aria-label={t('Reset view')}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-border/60 bg-card/90 text-muted-foreground shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
                  >
                    <Crosshair className="h-4 w-4" />
                  </button>
                </div>

                {/* Legend */}
                <div className="absolute bottom-4 left-4 z-[400] hidden rounded-2xl border border-border/60 bg-card/90 px-3.5 py-3 shadow-sm backdrop-blur-xl sm:block">
                  <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">{t('Legend')}</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                    {segments.map((segment) => (
                      <span key={segment.label} className="flex items-center gap-1.5 text-[11px] font-medium text-foreground/80">
                        <span className={cn('h-2 w-2 rounded-full', segment.color)} /> {segment.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pointer-events-none absolute bottom-14 right-4 z-[400] rounded-full border border-border/60 bg-card/90 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground shadow-sm backdrop-blur-xl">
                  <Navigation className="mr-1.5 inline h-3 w-3 text-primary" />{t('Tangail district, Bangladesh')}
                </div>
              </div>

              {/* Mobile list view */}
              {view === 'list' && (
                <div className="scrollbar-slim max-h-[620px] overflow-y-auto p-2 lg:hidden">
                  <p className="px-1 pb-3 pt-2 text-xs font-bold text-muted-foreground">{t('Reports on map')} ({formatNumber(reports.length)})</p>
                  {isLoading ? (
                    <div className="space-y-3">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-28 w-full rounded-2xl" />)}</div>
                  ) : reports.length ? (
                    list(reports)
                  ) : (
                    <EmptyState title={t('No reports to show')} description={t('Adjust your filters or check back after new reports are approved.')} />
                  )}
                </div>
              )}
            </div>
          </Reveal>

          {/* ----------------------------- Sidebar ------------------------------- */}
          <aside className="hidden space-y-4 lg:block">
            <Reveal variant="right" delay={0.15} className="lg:sticky lg:top-24">
              <div className="premium-card rounded-[1.5rem] p-4 hover:!translate-y-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                      <MapIcon className="h-4 w-4" />
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500" />
                    </span>
                    <div>
                      <h2 className="text-sm font-extrabold leading-tight">{t('Reports on map')}</h2>
                      <p className="text-[11px] text-muted-foreground">{t('Live from the community')}</p>
                    </div>
                  </div>
                  <Badge className="rounded-full bg-primary/10 text-primary hover:bg-primary/10">{formatNumber(reports.length)}</Badge>
                </div>

                {/* Status distribution */}
                <div className="mt-4 rounded-2xl border border-border/60 bg-muted/40 p-3">
                  <div className="flex h-1.5 overflow-hidden rounded-full bg-muted">
                    {reports.length > 0 ? (
                      segments.map((segment) => (
                        <span
                          key={segment.label}
                          className={cn('h-full transition-all duration-500', segment.color)}
                          style={{ width: `${(segment.count / reports.length) * 100}%` }}
                        />
                      ))
                    ) : (
                      <span className="h-full w-full bg-border" />
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {segments.map((segment) => (
                      <span key={segment.label} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <span className={cn('h-2 w-2 rounded-full', segment.color)} /> {segment.label}
                        </span>
                        <span className="font-bold tabular-nums">{formatNumber(segment.count)}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="my-4 h-px bg-gradient-to-r from-primary/25 via-border to-transparent" />

                <div className="scrollbar-slim max-h-[calc(100vh-22rem)] min-h-[240px] overflow-y-auto pr-1">
                  {isLoading ? (
                    <div className="space-y-3">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-28 w-full rounded-2xl" />)}</div>
                  ) : reports.length ? (
                    list(reports)
                  ) : (
                    <EmptyState title={t('No reports to show')} description={t('Adjust your filters or check back after new reports are approved.')} />
                  )}
                </div>
              </div>
            </Reveal>
          </aside>
        </div>

        {isError && <ErrorState className="mt-5" message={errorMessage(error)} onRetry={() => refetch()} />}
      </div>
    </div>
  );
}
