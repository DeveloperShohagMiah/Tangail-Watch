import * as React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search, SlidersHorizontal, LayoutGrid, List, X, ArrowRight, Compass, Clock3, Activity,
  CheckCircle2, Flame, RotateCcw, Sparkles, Command, MapPinned, Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet.jsx';
import { ReportCard } from '@/components/reports/ReportCard.jsx';
import { EmptyState, ErrorState, ReportCardSkeleton } from '@/components/common/StateViews.jsx';
import { PaginationControls } from '@/components/common/PaginationControls.jsx';
import { Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { CountUp } from '@/components/common/CountUp.jsx';
import FilterSelect from '@/components/common/FilterSelect.jsx';
import DateField from '@/components/common/DateField.jsx';
import { useGetReportsQuery } from '@/features/reports/reportsApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { useGetPublicStatsQuery } from '@/features/dashboard/dashboardApi.js';
import { PUBLIC_STATUS_OPTIONS, PRIORITIES, UPZILAS } from '@/lib/constants.js';
import { CategoryIcon, cn, errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

const EMPTY_FILTERS = {
  search: '', category: '', status: '', upazila: '', priority: '', dateFrom: '', dateTo: '', sort: '-createdAt',
};

const FILTER_KEYS = ['search', 'category', 'status', 'upazila', 'priority', 'dateFrom', 'dateTo'];

const chipClass = (active) => cn(
  'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors motion-reduce:transition-none',
  active
    ? 'border-primary bg-primary text-primary-foreground'
    : 'border-border/70 text-muted-foreground hover:border-foreground/30 hover:text-foreground',
);

export default function ReportsPage() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = React.useState(() => ({
    ...EMPTY_FILTERS,
    ...Object.fromEntries(Object.keys(EMPTY_FILTERS).filter((key) => searchParams.get(key)).map((key) => [key, searchParams.get(key)])),
  }));
  const [page, setPage] = React.useState(() => Number(searchParams.get('page')) || 1);
  const [view, setView] = React.useState(() => {
    try { return window.localStorage.getItem('tangail-watch-view') === 'list' ? 'list' : 'grid'; } catch { return 'grid'; }
  });
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [activePreset, setActivePreset] = React.useState(() => (FILTER_KEYS.some((key) => searchParams.get(key)) ? 'custom' : 'all'));
  const [debouncedSearch, setDebouncedSearch] = React.useState(filters.search);
  const searchRef = React.useRef(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  React.useEffect(() => {
    try { window.localStorage.setItem('tangail-watch-view', view); } catch { /* storage unavailable */ }
  }, [view]);

  // Keep filters shareable through the URL without remounting the page.
  React.useEffect(() => {
    const next = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && !(key === 'sort' && value === '-createdAt')) next.set(key, value);
    });
    if (page > 1) next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }, [filters, page, setSearchParams]);

  React.useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const params = React.useMemo(() => {
    const result = { page, limit: 12, sort: filters.sort };
    FILTER_KEYS.forEach((key) => {
      if (key !== 'search' && filters[key]) result[key] = filters[key];
    });
    if (debouncedSearch) result.search = debouncedSearch;
    return result;
  }, [page, filters, debouncedSearch]);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetReportsQuery(params);
  const { data: categoriesData } = useGetCategoriesQuery();
  const { data: statsData } = useGetPublicStatsQuery();

  const categories = (categoriesData?.data || []).filter((category) => !category.parentCategory);
  const stats = statsData?.data || {};
  const reports = data?.data || [];
  const meta = data?.meta;

  const update = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
    setActivePreset('custom');
  };

  const applyPreset = (patch, id = 'custom') => {
    setFilters({ ...EMPTY_FILTERS, ...patch });
    setPage(1);
    setActivePreset(id);
  };

  const removeFilter = (key) => update(key, '');

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setDebouncedSearch('');
    setPage(1);
    setActivePreset('all');
  };

  const activeFilters = FILTER_KEYS.filter((key) => filters[key]);

  const filterLabel = (key) => {
    const value = filters[key];
    if (key === 'search') return `${t('Search')}: ${value}`;
    if (key === 'category') return t(categories.find((c) => c.id === value)?.name || value);
    if (key === 'status') return t(PUBLIC_STATUS_OPTIONS.find((s) => s.value === value)?.label || value);
    if (key === 'priority') return t(PRIORITIES.find((p) => p.value === value)?.label || value);
    if (key === 'dateFrom') return `${t('From')}: ${value}`;
    if (key === 'dateTo') return `${t('To')}: ${value}`;
    return value;
  };

  const presets = [
    { id: 'all', label: t('All reports'), icon: LayoutGrid, patch: {} },
    { id: 'latest', label: t('Latest'), icon: Clock3, patch: { sort: '-createdAt' } },
    { id: 'progress', label: t('In progress'), icon: Activity, patch: { status: 'in_progress' } },
    { id: 'resolved', label: t('Resolved'), icon: CheckCircle2, patch: { status: 'resolved' } },
    { id: 'priority', label: t('High priority'), icon: Flame, patch: { priority: 'high' } },
  ];

  const statItems = [
    { label: t('Approved reports'), value: stats.approved, icon: Sparkles },
    { label: t('Resolved issues'), value: stats.resolved, icon: CheckCircle2 },
    { label: t('In progress'), value: stats.inProgress, icon: Activity },
  ];

  const fieldLabel = 'text-xs font-medium text-muted-foreground';

  const filterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-border/60 pb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight">{t('Filters')}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{activeFilters.length ? `${activeFilters.length} ${t('Active')}` : t('All reports')}</p>
        </div>
        {activeFilters.length > 0 && (
          <Button variant="ghost" size="sm" className="h-auto p-0 text-xs font-semibold text-primary" onClick={clearFilters}>{t('Clear all')}</Button>
        )}
      </div>

      <div className="space-y-2">
        <label className={fieldLabel} htmlFor="category-filter">{t('Category')}</label>
        <FilterSelect id="category-filter" value={filters.category} onValueChange={(value) => update('category', value)}
          options={[{ value: '', label: t('All categories') }, ...categories.map((category) => ({ value: category.id, label: t(category.name) }))]} />
      </div>

      <div className="space-y-2">
        <label className={fieldLabel} htmlFor="status-filter">{t('Status')}</label>
        <FilterSelect id="status-filter" value={filters.status} onValueChange={(value) => update('status', value)}
          options={[{ value: '', label: t('Any status') }, ...PUBLIC_STATUS_OPTIONS.map((status) => ({ value: status.value, label: status.label }))]} />
      </div>

      <div className="space-y-2">
        <label className={fieldLabel} htmlFor="priority-filter">{t('Priority')}</label>
        <FilterSelect id="priority-filter" value={filters.priority} onValueChange={(value) => update('priority', value)}
          options={[{ value: '', label: t('Any priority') }, ...PRIORITIES.map((priority) => ({ value: priority.value, label: priority.label }))]} />
      </div>

      <div className="space-y-2">
        <label className={fieldLabel} htmlFor="upazila-filter">{t('Upazila')}</label>
        <FilterSelect id="upazila-filter" value={filters.upazila} onValueChange={(value) => update('upazila', value)}
          options={[{ value: '', label: t('All upazilas') }, ...UPZILAS.map((upazila) => ({ value: upazila, label: t(upazila) }))]} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className={fieldLabel} htmlFor="date-from">{t('From')}</label>
          <DateField id="date-from" value={filters.dateFrom} onChange={(value) => update('dateFrom', value)} />
        </div>
        <div className="space-y-2">
          <label className={fieldLabel} htmlFor="date-to">{t('To')}</label>
          <DateField id="date-to" value={filters.dateTo} onChange={(value) => update('dateTo', value)} />
        </div>
      </div>

      <Button variant="outline" className="w-full rounded-full" onClick={clearFilters} disabled={!activeFilters.length}>
        <RotateCcw className="h-4 w-4" /> {t('Reset filters')}
      </Button>
    </div>
  );

  return (
    <div className="relative isolate">
      {/* ------------------------------- Header band ------------------------------- */}
      <section className="relative isolate overflow-hidden bg-deep text-white">
        <img src="/images/tangail-misty.jpg" alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep/95 via-deep/80 to-deep/50" />
        <div className="container-page grid gap-12 py-20 lg:grid-cols-12 lg:items-end lg:py-28">
          <div className="lg:col-span-7">
            <h1 className="text-5xl font-medium leading-[1] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              <span className="block">{t('Civic reports in')}</span>
              <span className="block text-white/45">{t('Tangail')}</span>
            </h1>
            <p className="mt-7 max-w-lg text-pretty text-base leading-relaxed text-white/70 sm:text-lg">
              {t('Browse reports approved by our moderators. Use search, filters and quick views to find issues that matter to you.')}
            </p>
            <Button asChild size="lg" className="group mt-9 h-14 rounded-full bg-white py-0 pl-7 pr-2 text-[15px] font-semibold text-deep hover:bg-white/90">
              <Link to="/report-issue">
                {t('Report an issue')}
                <span className="ml-3 grid h-10 w-10 place-items-center rounded-full bg-deep text-white transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none"><ArrowRight className="h-4 w-4" /></span>
              </Link>
            </Button>
          </div>

          <dl className="glass-dark grid grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-3xl border border-white/10 lg:col-span-5">
            {statItems.map((item) => (
              <div key={item.label} className="p-4 sm:p-6">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-white/60">
                  <item.icon className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden /> <span className="truncate">{item.label}</span>
                </dt>
                <dd className="mt-3 text-3xl font-light tabular-nums tracking-tight text-white sm:text-5xl"><CountUp value={item.value ?? 0} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="container-page py-12 lg:py-16">
        {/* ------------------------------ Quick views ------------------------------ */}
        <div className="scrollbar-slim flex items-center gap-1 overflow-x-auto border-b border-border/60">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.patch, preset.id)}
              aria-pressed={activePreset === preset.id}
              className={cn(
                'focus-ring relative inline-flex h-12 shrink-0 items-center gap-2 px-4 text-sm font-medium transition-colors motion-reduce:transition-none',
                activePreset === preset.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <preset.icon className="h-4 w-4" /> {preset.label}
              {activePreset === preset.id && (
                <motion.span layoutId="reports-preset-underline" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
              )}
            </button>
          ))}
        </div>

        <div className="scrollbar-slim mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <button type="button" onClick={() => update('category', '')} className={chipClass(!filters.category)}>{t('All')}</button>
          {categories.map((category) => (
            <button key={category.id} type="button" onClick={() => update('category', category.id)} className={chipClass(filters.category === category.id)}>
              <CategoryIcon name={category.icon} className="h-3.5 w-3.5" /> {t(category.name)}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[280px_1fr]">
          {/* Sidebar filters (desktop) */}
          <aside className="hidden space-y-5 lg:block">
            <div className="sticky top-[4.5rem] space-y-5">
              <div className="rounded-3xl border border-border/60 bg-card p-6">{filterPanel}</div>

              <div className="image-zoom group relative overflow-hidden rounded-3xl">
                <img src="/images/tangail-fields.jpg" alt="" className="h-48 w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-base font-semibold text-white">{t('Prefer a map?')}</p>
                  <p className="mt-1 text-xs text-white/70">{t('See where reports are happening across Tangail.')}</p>
                  <Button asChild variant="secondary" size="sm" className="mt-3 rounded-full">
                    <Link to="/map"><MapPinned className="h-3.5 w-3.5" /> {t('Open interactive map')}</Link>
                  </Button>
                </div>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0 space-y-6">
            {/* Toolbar */}
            <div className="glass sticky top-[4.5rem] z-30 rounded-2xl border border-border/60 p-2.5 shadow-[0_20px_50px_-30px_rgba(6,78,59,0.45)]">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    ref={searchRef}
                    value={filters.search}
                    onChange={(e) => update('search', e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Escape') { update('search', ''); e.currentTarget.blur(); } }}
                    placeholder={t('Search reports by title, description or locality…')}
                    className="h-12 rounded-xl border-transparent bg-muted/60 pl-11 pr-16 focus-visible:bg-card"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border bg-card/70 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground sm:inline-flex">
                    <Command className="h-3 w-3" /> K
                  </span>
                  {filters.search && (
                    <button type="button" onClick={() => update('search', '')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:right-14" aria-label={t('Clear search')}><X className="h-4 w-4" /></button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <FilterSelect
                    value={filters.sort}
                    onValueChange={(value) => update('sort', value)}
                    ariaLabel={t('Sort reports')}
                    className="h-12 min-w-40 rounded-xl"
                    options={[
                      { value: '-createdAt', label: t('Newest first') },
                      { value: 'createdAt', label: t('Oldest first') },
                      { value: '-dateObserved', label: t('Recently observed') },
                      { value: 'priority', label: t('Priority') },
                    ]}
                  />

                  <div className="relative flex h-12 items-center rounded-xl border bg-card/80 p-1">
                    {['grid', 'list'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setView(mode)}
                        aria-label={t(mode === 'grid' ? 'Grid view' : 'List view')}
                        aria-pressed={view === mode}
                        className={cn('relative grid h-9 w-9 place-items-center rounded-lg transition-colors', view === mode ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
                      >
                        {view === mode && <motion.span layoutId="reports-view-pill" className="absolute inset-0 rounded-lg bg-primary" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                        {mode === 'grid' ? <LayoutGrid className="relative z-10 h-4 w-4" /> : <List className="relative z-10 h-4 w-4" />}
                      </button>
                    ))}
                  </div>

                  <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
                    <div className="relative shrink-0 lg:hidden">
                      <SheetTrigger asChild>
                        <Button variant="outline" size="icon" className="h-12 w-11 rounded-xl" aria-label={t('Filters')}>
                          <SlidersHorizontal className="h-4 w-4" />
                        </Button>
                      </SheetTrigger>
                      {activeFilters.length > 0 && (
                        <span aria-hidden className="pointer-events-none absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-card bg-primary px-0.5 text-[10px] font-extrabold leading-none text-primary-foreground">
                          {activeFilters.length}
                        </span>
                      )}
                    </div>
                    <SheetContent side="left" className="w-[320px] border-r border-border/60 bg-card p-0">
                      <SheetTitle className="sr-only">{t('Filters')}</SheetTitle>
                      <div className="scrollbar-slim h-full overflow-y-auto p-6">{filterPanel}</div>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>
            </div>

            {/* Result count + active filters */}
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 px-1">
              <p className="flex items-baseline gap-2 text-sm text-muted-foreground">
                {isLoading ? (
                  <>{t('Loading reports…')} <Loader2 className="h-3.5 w-3.5 animate-spin self-center" /></>
                ) : (
                  <><span className="text-3xl font-semibold tabular-nums tracking-tight text-foreground"><CountUp value={meta?.total ?? 0} /></span> {meta?.total === 1 ? t('report found') : t('reports found')}</>
                )}
                {isFetching && !isLoading && <span className="h-1.5 w-1.5 animate-pulse self-center rounded-full bg-primary" />}
              </p>
              <p className="text-xs text-muted-foreground">{t('Only approved reports are shown')}</p>
            </div>

            {activeFilters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeFilters.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => removeFilter(key)}
                    aria-label={`${t('Clear filters')}: ${filterLabel(key)}`}
                    className="group focus-ring inline-flex items-center gap-1.5 rounded-full border border-border bg-card py-1 pl-3.5 pr-1.5 text-xs font-medium transition-colors hover:border-primary/40"
                  >
                    {filterLabel(key)}
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-muted transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><X className="h-3 w-3" /></span>
                  </button>
                ))}
                <Button variant="ghost" size="sm" className="h-auto p-0 text-xs font-semibold text-muted-foreground hover:text-primary" onClick={clearFilters}>{t('Clear all')}</Button>
              </div>
            )}

            {/* Results */}
            {isError ? (
              <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
            ) : isLoading ? (
              <div className={cn('grid gap-6', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : '')}>
                {Array.from({ length: 6 }).map((_, index) => <ReportCardSkeleton key={index} />)}
              </div>
            ) : reports.length ? (
              <Stagger className={cn('grid gap-6', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1')} stagger={0.08}>
                {reports.map((report) => <StaggerItem key={report.id} className="h-full"><ReportCard report={report} compact={view === 'list'} /></StaggerItem>)}
              </Stagger>
            ) : (
              <EmptyState
                icon={Compass}
                title={t('No reports match your filters')}
                description={t('Try a different search, or use a quick view below to explore more reports.')}
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button className="rounded-full" onClick={clearFilters}>{t('Clear filters')}</Button>
                    <Button variant="outline" className="rounded-full" onClick={() => applyPreset({ status: 'resolved' }, 'resolved')}>{t('Show resolved')}</Button>
                  </div>
                }
              />
            )}

            {!isLoading && !isError && meta && <PaginationControls meta={meta} onPageChange={(next) => { setPage(next); window.scrollTo({ top: 260, behavior: 'smooth' }); }} />}
          </div>
        </div>
      </div>
    </div>
  );
}