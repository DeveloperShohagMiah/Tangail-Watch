import * as React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, ArrowUpRight, CheckCircle2, Crosshair, Layers, List, Map as MapIcon, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { EmptyState, ErrorState } from '@/components/common/StateViews.jsx';
import FilterSelect from '@/components/common/FilterSelect.jsx';
import { useGetReportsQuery } from '@/features/reports/reportsApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { PUBLIC_STATUS_OPTIONS, UPZILAS } from '@/lib/constants.js';
import { CategoryIcon, cn, errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

const FILTER_KEYS = ['search', 'category', 'status', 'upazila'];
const EMPTY_FILTERS = { search: '', category: '', status: '', upazila: '' };
const ACTIVE_STATUSES = new Set(['under_review', 'verified', 'forwarded', 'in_progress']);

function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function ReportListItem({ report, selected, onSelect, formatDate, t }) {
  return (
    <Link
      to={`/reports/${report.id}`}
      id={`map-report-${report.id}`}
      onClick={() => onSelect(report.id)}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'group focus-ring flex items-start gap-3.5 rounded-2xl border p-4 transition-colors motion-reduce:transition-none',
        selected ? 'border-primary bg-primary/5 ring-1 ring-primary/20' : 'border-border/60 bg-card hover:border-primary/40 hover:bg-muted/40',
      )}
    >
      <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <CategoryIcon name={report.category?.icon} className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        {report.category?.name && <span className="block text-xs text-muted-foreground">{t(report.category.name)}</span>}
        <span className="mt-0.5 flex items-start justify-between gap-2">
          <span className={cn('line-clamp-2 text-sm font-semibold leading-snug tracking-tight group-hover:text-primary', selected && 'text-primary')}>{report.title}</span>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
        </span>
        <span className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <StatusBadge status={report.status} className="text-[10px]" />
          {report.location?.approximate && <Badge variant="outline" className="text-[10px]">{t('Masked')}</Badge>}
        </span>
        <span className="mt-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" aria-hidden />{report.upazila ? t(report.upazila) : t('Tangail')} · {formatDate(report.createdAt)}
        </span>
      </span>
    </Link>
  );
}

/** Loading / empty / list states shared by the desktop sidebar and the mobile list view. */
function ReportList({ reports, isLoading, selectedId, onSelect, formatDate, t }) {
  if (isLoading) return <div className="space-y-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}</div>;
  if (!reports.length) return <EmptyState title={t('No reports to show')} description={t('Adjust your filters or check back after new reports are approved.')} />;
  return (
    <ul className="space-y-3">
      {reports.map((report) => (
        <li key={report.id}><ReportListItem report={report} selected={report.id === selectedId} onSelect={onSelect} formatDate={formatDate} t={t} /></li>
      ))}
    </ul>
  );
}

export default function MapPage() {
  const { t, formatDate, formatNumber } = useLanguage();
  const [filters, setFilters] = React.useState(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = React.useState(false);
  const [view, setView] = React.useState('map');
  const [selectedId, setSelectedId] = React.useState(null);
  const [resetKey, setResetKey] = React.useState(0);
  const debouncedSearch = useDebouncedValue(filters.search);

  const params = React.useMemo(() => {
    const p = { limit: 200, sort: '-createdAt' };
    if (debouncedSearch) p.search = debouncedSearch;
    if (filters.category) p.category = filters.category;
    if (filters.status) p.status = filters.status;
    if (filters.upazila) p.upazila = filters.upazila;
    return p;
  }, [debouncedSearch, filters.category, filters.status, filters.upazila]);

  const { data, isLoading, isError, error, refetch } = useGetReportsQuery(params);
  const { data: categoriesData } = useGetCategoriesQuery();
  const categories = React.useMemo(() => (categoriesData?.data || []).filter((c) => !c.parentCategory), [categoriesData]);
  const reports = React.useMemo(() => data?.data || [], [data]);

  // Stable array so the map does not refit on every render.
  const mappedReports = React.useMemo(
    () => reports.filter((r) => Array.isArray(r.location?.coordinates) && r.location.coordinates.length === 2),
    [reports],
  );

  const counts = React.useMemo(() => {
    const resolved = reports.filter((r) => r.status === 'resolved').length;
    const active = reports.filter((r) => ACTIVE_STATUSES.has(r.status)).length;
    const rejected = reports.filter((r) => r.status === 'rejected').length;
    return {
      resolved, active, rejected,
      other: Math.max(0, reports.length - resolved - active - rejected),
      upazilas: new Set(reports.map((r) => r.upazila).filter(Boolean)).size,
    };
  }, [reports]);

  const activeFilters = FILTER_KEYS.filter((key) => filters[key]);
  const update = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const clearFilters = () => { setFilters(EMPTY_FILTERS); setShowFilters(false); };
  const resetView = () => { setSelectedId(null); setResetKey((k) => k + 1); };

  const filterLabel = (key) => {
    const value = filters[key];
    if (key === 'search') return `${t('Search')}: ${value}`;
    if (key === 'category') return t(categories.find((c) => c.id === value)?.name || value);
    if (key === 'status') return t(PUBLIC_STATUS_OPTIONS.find((s) => s.value === value)?.label || value);
    return value;
  };

  const metrics = [
    { label: t('Mapped reports'), value: mappedReports.length, icon: MapPin },
    { label: t('Resolved'), value: counts.resolved, icon: CheckCircle2 },
    { label: t('In progress'), value: counts.active, icon: Activity },
    { label: t('Upazilas covered'), value: counts.upazilas, icon: Layers },
  ];
  const segments = [
    { label: t('Resolved'), count: counts.resolved, color: 'bg-emerald-500' },
    { label: t('In progress'), count: counts.active, color: 'bg-amber-500' },
    { label: t('Submitted'), count: counts.other, color: 'bg-slate-400' },
    { label: t('Rejected'), count: counts.rejected, color: 'bg-rose-500' },
  ];

  const listProps = { reports, isLoading, selectedId, onSelect: setSelectedId, formatDate, t };
  const overlay = 'border border-border/60 bg-card/90 shadow-lg backdrop-blur-md';

  return (
    <div className="relative isolate">
      {/* ------------------------------- Header band ------------------------------- */}
      <header className="relative isolate overflow-hidden bg-deep text-white">
        <img src="/images/tangail-misty.jpg" alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep/95 via-deep/80 to-deep/50" />
        <div className="container-page grid gap-10 pb-28 pt-16 lg:grid-cols-12 lg:items-end lg:pb-32 lg:pt-24">
          <div className="lg:col-span-7">
            <h1 className="text-balance text-5xl font-medium leading-[1] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              {t('Every report has a')} <span className="text-white/45">{t('place')}</span>
            </h1>
            <p className="mt-7 max-w-lg text-pretty text-base leading-relaxed text-white/70 sm:text-lg">{t('See where approved community reports are located. Sensitive reports show only an approximate area.')}</p>
            <Button asChild size="lg" className="group mt-9 h-14 rounded-full bg-white py-0 pl-7 pr-2 text-[15px] font-semibold text-deep hover:bg-white/90">
              <Link to="/report-issue">
                {t('Report an issue')}
                <span className="ml-3 grid h-10 w-10 place-items-center rounded-full bg-deep text-white transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none"><ArrowRight className="h-4 w-4" /></span>
              </Link>
            </Button>
          </div>

          <dl className="glass-dark grid grid-cols-2 overflow-hidden rounded-3xl border border-white/10 lg:col-span-5">
            {metrics.map((metric) => (
              <div key={metric.label} className="border-white/10 p-5 even:border-l [&:nth-child(n+3)]:border-t sm:p-6">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-white/60">
                  <metric.icon className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden /><span className="truncate">{metric.label}</span>
                </dt>
                <dd className="mt-3 text-4xl font-light tabular-nums tracking-tight text-white sm:text-5xl">{isLoading ? '—' : formatNumber(metric.value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="container-page pb-16 lg:pb-24">
        {/* Filters overlap the header band */}
        <section aria-label={t('Filters')} className="relative z-20 -mt-9 rounded-2xl border border-border/60 bg-card p-2.5 shadow-[0_24px_60px_-30px_rgba(6,78,59,0.5)]">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                type="search"
                value={filters.search}
                onChange={(e) => update('search', e.target.value)}
                placeholder={t('Search reports…')}
                aria-label={t('Search reports…')}
                className="h-12 rounded-xl border-transparent bg-muted/60 pl-11 pr-10 focus-visible:bg-card"
              />
              {filters.search && (
                <button type="button" aria-label={t('Clear')} onClick={() => update('search', '')} className="focus-ring absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-12 flex-1 rounded-xl sm:hidden"
                aria-expanded={showFilters}
                aria-controls="map-filters"
                onClick={() => setShowFilters((s) => !s)}
              >
                <SlidersHorizontal className="h-4 w-4" />{t('Filters')}
                {activeFilters.length > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{activeFilters.length}</span>}
              </Button>

              <div role="group" aria-label={t('View')} className="flex h-12 items-center rounded-xl border border-border p-1 lg:hidden">
                {[['map', MapIcon, t('Map')], ['list', List, t('List')]].map(([key, Icon, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setView(key)}
                    aria-pressed={view === key}
                    aria-label={label}
                    className={cn('focus-ring grid h-9 w-11 place-items-center rounded-lg transition-colors', view === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </button>
                ))}
              </div>
            </div>

            <div id="map-filters" className={cn('grid grid-cols-2 gap-2 sm:flex', !showFilters && 'hidden sm:flex')}>
              <FilterSelect
                className="h-12 w-full rounded-xl sm:w-44"
                value={filters.category}
                onValueChange={(v) => update('category', v)}
                ariaLabel={t('Filter by category')}
                options={[{ value: '', label: t('All categories') }, ...categories.map((c) => ({ value: c.id, label: t(c.name) }))]}
              />
              <FilterSelect
                className="h-12 w-full rounded-xl sm:w-40"
                value={filters.status}
                onValueChange={(v) => update('status', v)}
                ariaLabel={t('Filter by status')}
                options={[{ value: '', label: t('Any status') }, ...PUBLIC_STATUS_OPTIONS.map((s) => ({ value: s.value, label: t(s.label) }))]}
              />
              <FilterSelect
                className="col-span-2 h-12 w-full rounded-xl sm:col-span-1 sm:w-40"
                value={filters.upazila}
                onValueChange={(v) => update('upazila', v)}
                ariaLabel={t('Filter by upazila')}
                options={[{ value: '', label: t('All upazilas') }, ...UPZILAS.map((u) => ({ value: u, label: t(u) }))]}
              />
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-border/60 px-1 pt-3">
              {activeFilters.map((key) => (
                <button key={key} type="button" onClick={() => update(key, '')} className="group focus-ring inline-flex items-center gap-1.5 rounded-full border border-border bg-card py-1 pl-3.5 pr-1.5 text-xs font-medium transition-colors hover:border-primary/40">
                  {filterLabel(key)}
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-muted transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><X className="h-3 w-3" aria-hidden /></span>
                  <span className="sr-only">{t('Clear')}</span>
                </button>
              ))}
              <button type="button" onClick={clearFilters} className="focus-ring ml-auto rounded text-xs font-semibold text-muted-foreground hover:text-primary">{t('Clear all')}</button>
            </div>
          )}
        </section>

        {isError && <ErrorState className="mt-6" message={errorMessage(error)} onRetry={() => refetch()} />}

        <p className="sr-only" aria-live="polite">{`${t('Reports on map')}: ${formatNumber(reports.length)}`}</p>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
          {/* Map */}
          <div className={cn('relative min-w-0', view === 'list' && 'hidden lg:block')}>
            <div className="relative h-[480px] overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm sm:h-[580px] lg:h-[44rem]" role="region" aria-label={t('Live community map')}>
              {isLoading ? (
                <Skeleton className="h-full w-full rounded-none" />
              ) : (
                <ReportMap reports={mappedReports} height="100%" className="rounded-none border-0" selectedId={selectedId} onSelect={setSelectedId} resetKey={resetKey} />
              )}

              <button
                type="button"
                onClick={resetView}
                aria-label={t('Reset view')}
                className={cn('focus-ring absolute right-4 top-4 z-[500] grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition-colors hover:text-primary', overlay)}
              >
                <Crosshair className="h-4 w-4" aria-hidden />
              </button>

              <div className={cn('absolute bottom-4 left-4 z-[400] hidden rounded-2xl px-4 py-3 sm:block', overlay)}>
                <p className="mb-2 text-xs font-semibold">{t('Legend')}</p>
                <ul className="grid grid-cols-2 gap-x-5 gap-y-1.5">
                  {segments.map((s) => (
                    <li key={s.label} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className={cn('h-2 w-2 rounded-full', s.color)} aria-hidden />{s.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Mobile list view */}
          {view === 'list' && (
            <div className="scrollbar-slim max-h-[640px] overflow-y-auto lg:hidden">
              <ReportList {...listProps} />
            </div>
          )}

          {/* Desktop sidebar */}
          <aside className="hidden lg:block" aria-label={t('Reports on map')}>
            <div className="sticky top-24 rounded-3xl border border-border/60 bg-card p-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold tracking-tight">{t('Reports on map')}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t('Live from the community')}</p>
                </div>
                <span className="text-4xl font-light tabular-nums leading-none tracking-tight">{formatNumber(reports.length)}</span>
              </div>

              <div className="mt-5">
                <div className="flex h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                  {reports.length > 0 && segments.map((s) => (
                    <span key={s.label} className={cn('h-full transition-[width] duration-500 motion-reduce:transition-none', s.color)} style={{ width: `${(s.count / reports.length) * 100}%` }} />
                  ))}
                </div>
                <ul className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2">
                  {segments.map((s) => (
                    <li key={s.label} className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 text-muted-foreground"><span className={cn('h-2 w-2 rounded-full', s.color)} aria-hidden />{s.label}</span>
                      <span className="font-semibold tabular-nums">{formatNumber(s.count)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="scrollbar-slim -mr-1.5 mt-5 max-h-[calc(100vh-26rem)] min-h-[240px] overflow-y-auto border-t border-border/60 pr-1.5 pt-5">
                <ReportList {...listProps} />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}