import * as React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  ArrowUpRight,
  Compass,
  Clock3,
  Activity,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  Command,
  MapPinned,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet.jsx';
import { ReportCard } from '@/components/reports/ReportCard.jsx';
import { EmptyState, ErrorState, ReportCardSkeleton } from '@/components/common/StateViews.jsx';
import { PaginationControls } from '@/components/common/PaginationControls.jsx';
import { Reveal, Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { CountUp } from '@/components/common/CountUp.jsx';
import { SectionHeading } from '@/components/common/SectionHeading.jsx';
import FilterSelect from '@/components/common/FilterSelect.jsx';
import DateField from '@/components/common/DateField.jsx';
import { useGetReportsQuery } from '@/features/reports/reportsApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { useGetPublicStatsQuery } from '@/features/dashboard/dashboardApi.js';
import { PUBLIC_STATUS_OPTIONS, PRIORITIES, UPZILAS } from '@/lib/constants.js';
import { CategoryIcon, cn, errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

const EMPTY_FILTERS = {
  search: '',
  category: '',
  status: '',
  upazila: '',
  priority: '',
  dateFrom: '',
  dateTo: '',
  sort: '-createdAt',
};

const FILTER_KEYS = ['search', 'category', 'status', 'upazila', 'priority', 'dateFrom', 'dateTo'];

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
    if (key === 'category') return categories.find((c) => c.id === value)?.name || value;
    if (key === 'status') return t(PUBLIC_STATUS_OPTIONS.find((s) => s.value === value)?.label || value);
    if (key === 'priority') return t(PRIORITIES.find((p) => p.value === value)?.label || value);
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
    { label: t('Approved reports'), value: stats.approved, icon: Sparkles, tone: 'from-emerald-500/15 to-emerald-500/0 text-emerald-700' },
    { label: t('Resolved issues'), value: stats.resolved, icon: CheckCircle2, tone: 'from-teal-500/15 to-teal-500/0 text-teal-700' },
    { label: t('In progress'), value: stats.inProgress, icon: Activity, tone: 'from-amber-500/15 to-amber-500/0 text-amber-700' },
  ];

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10"><SlidersHorizontal className="h-4 w-4" /></span>
          <div>
            <h2 className="text-sm font-extrabold leading-tight">{t('Filters')}</h2>
            <p className="text-[10px] text-muted-foreground">{activeFilters.length ? `${activeFilters.length} ${t('Active')}` : t('All reports')}</p>
          </div>
        </div>
        {activeFilters.length > 0 && (
          <Button variant="ghost" size="sm" className="h-auto p-0 text-xs font-bold text-primary" onClick={clearFilters}>{t('Clear all')}</Button>
        )}
      </div>
      <div className="h-px bg-gradient-to-r from-primary/35 via-border to-transparent" />

      <div className="space-y-2">
        <label className="text-xs font-bold" htmlFor="category-filter">{t('Category')}</label>
        <FilterSelect
          id="category-filter"
          value={filters.category}
          onValueChange={(value) => update('category', value)}
          options={[{ value: '', label: t('All categories') }, ...categories.map((category) => ({ value: category.id, label: category.name }))]}
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold" htmlFor="status-filter">{t('Status')}</label>
        <FilterSelect
          id="status-filter"
          value={filters.status}
          onValueChange={(value) => update('status', value)}
          options={[{ value: '', label: t('Any status') }, ...PUBLIC_STATUS_OPTIONS.map((status) => ({ value: status.value, label: status.label }))]}
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold" htmlFor="priority-filter">{t('Priority')}</label>
        <FilterSelect
          id="priority-filter"
          value={filters.priority}
          onValueChange={(value) => update('priority', value)}
          options={[{ value: '', label: t('Any priority') }, ...PRIORITIES.map((priority) => ({ value: priority.value, label: priority.label }))]}
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold" htmlFor="upazila-filter">{t('Upazila')}</label>
        <FilterSelect
          id="upazila-filter"
          value={filters.upazila}
          onValueChange={(value) => update('upazila', value)}
          options={[{ value: '', label: t('All upazilas') }, ...UPZILAS.map((upazila) => ({ value: upazila, label: upazila }))]}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="text-xs font-bold" htmlFor="date-from">{t('From')}</label>
          <DateField id="date-from" value={filters.dateFrom} onChange={(value) => update('dateFrom', value)} />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold" htmlFor="date-to">{t('To')}</label>
          <DateField id="date-to" value={filters.dateTo} onChange={(value) => update('dateTo', value)} />
        </div>
      </div>

      <Button variant="outline" className="w-full rounded-full" onClick={clearFilters} disabled={!activeFilters.length}>
        <RotateCcw className="h-4 w-4" /> {t('Reset filters')}
      </Button>
    </div>
  );

  return (
    <div className="relative isolate overflow-hidden">
      <div className="grid-pattern pointer-events-none absolute inset-0 -z-20 opacity-40" />
      <div className="pointer-events-none absolute -right-40 -top-40 -z-10 h-96 w-96 animate-float rounded-full bg-primary/10 blur-[100px]" />
      <div className="pointer-events-none absolute -left-40 top-72 -z-10 h-96 w-96 animate-float-slow rounded-full bg-gold/10 blur-[100px]" />

      <div className="container-page py-10 lg:py-14">
        <SectionHeading
          eyebrow={t('Community feed')}
          title={<>{t('Civic reports in')}{' '}<span className="text-gradient">{t('Tangail')}</span></>}
          description={t('Browse reports approved by our moderators. Use search, filters and quick views to find issues that matter to you.')}
          action={<Button asChild className="rounded-full"><Link to="/report-issue">{t('Report an issue')}<ArrowUpRight /></Link></Button>}
        />

        {/* Live snapshot */}
        <div className="mt-8 flex items-center gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{t('Live snapshot')}</p>
          <span className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
        </div>
        <Reveal variant="down" delay={0.05} className="mt-3 grid gap-3 sm:grid-cols-3">
          {statItems.map((item, index) => (
            <div key={item.label} className="premium-card group relative flex items-center gap-4 overflow-hidden p-4">
              <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
              <div className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${item.tone} blur-2xl transition-transform duration-700 group-hover:scale-150`} />
              <div className={cn('relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br', item.tone)}><item.icon className="h-5 w-5" /></div>
              <div className="min-w-0">
                <p className="text-xl font-extrabold tabular-nums"><CountUp value={item.value ?? 0} /></p>
                <p className="truncate text-[11px] font-medium text-muted-foreground">{item.label}</p>
              </div>
              <span className="pointer-events-none absolute bottom-2 right-3 text-2xl font-black leading-none text-foreground/[0.04]">0{index + 1}</span>
            </div>
          ))}
        </Reveal>

        {/* Quick presets */}
        <Reveal variant="down" delay={0.1} className="glass mt-6 flex gap-2 overflow-x-auto rounded-2xl p-2 scrollbar-slim">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.patch, preset.id)}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all duration-300',
                activePreset === preset.id
                  ? 'border-transparent bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground shadow-[0_8px_20px_-10px_rgba(5,110,75,0.8)]'
                  : 'border-transparent bg-muted/50 text-muted-foreground hover:bg-primary/10 hover:text-primary',
              )}
            >
              <preset.icon className="h-3.5 w-3.5" /> {preset.label}
            </button>
          ))}
        </Reveal>

        {/* Category chips */}
        <Reveal variant="down" delay={0.15} className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-slim">
          <span className="shrink-0 pr-1 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{t('Topics')}</span>
          <button
            type="button"
            onClick={() => update('category', '')}
            className={cn('shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all', !filters.category ? 'border-primary/20 bg-primary/12 text-primary ring-1 ring-primary/20' : 'border-border/60 text-muted-foreground hover:bg-muted')}
          >
            {t('All')}
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => update('category', category.id)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all',
                filters.category === category.id ? 'border-primary/20 bg-primary/12 text-primary ring-1 ring-primary/20' : 'border-border/60 text-muted-foreground hover:bg-muted',
              )}
            >
              <CategoryIcon name={category.icon} className="h-3.5 w-3.5" /> {category.name}
            </button>
          ))}
        </Reveal>

        <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Sidebar filters (desktop) */}
          <aside className="hidden space-y-4 lg:block">
            <Reveal variant="right" className="glass sticky top-[4.5rem] space-y-6 rounded-[1.25rem] p-5 shadow-sm">
              {filterPanel}
            </Reveal>

            <Reveal variant="right" delay={0.15} className="image-zoom group relative overflow-hidden rounded-[1.25rem] border border-primary/20 shadow-sm">
              <img src="/images/tangail-fields.jpg" alt="" className="h-44 w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-sm font-extrabold text-white">{t('Prefer a map?')}</p>
                <p className="mt-1 text-xs text-white/70">{t('See where reports are happening across Tangail.')}</p>
                <Button asChild variant="secondary" size="sm" className="mt-3 rounded-full">
                  <Link to="/map"><MapPinned className="h-3.5 w-3.5" /> {t('Open interactive map')}</Link>
                </Button>
              </div>
            </Reveal>
          </aside>

          {/* Results */}
          <div className="min-w-0 space-y-5">
            {/* Toolbar */}
            <Reveal variant="down" className="glass sticky top-[4.5rem] z-30 rounded-[1.25rem] p-3 shadow-[0_16px_40px_-28px_rgba(6,78,59,0.5)]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    ref={searchRef}
                    value={filters.search}
                    onChange={(e) => update('search', e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Escape') { update('search', ''); e.currentTarget.blur(); } }}
                    placeholder={t('Search reports by title, description or locality…')}
                    className="h-11 rounded-xl border-transparent bg-muted/60 pl-10 pr-16 shadow-sm focus-visible:bg-card"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border bg-muted/60 px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground sm:inline-flex">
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
                    className="h-11 min-w-40 rounded-xl"
                    options={[
                      { value: '-createdAt', label: t('Newest first') },
                      { value: 'createdAt', label: t('Oldest first') },
                      { value: '-dateObserved', label: t('Recently observed') },
                      { value: 'priority', label: t('Priority') },
                    ]}
                  />

                  <div className="relative flex h-11 items-center rounded-xl border bg-card/80 p-1">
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
                    <div className="relative shrink-0">
                      <SheetTrigger asChild>
                        <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl" aria-label={t('Filters')}>
                          <SlidersHorizontal className="h-4 w-4" />
                        </Button>
                      </SheetTrigger>
                      {activeFilters.length > 0 && (
                        <span
                          aria-hidden
                          className="pointer-events-none absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-card bg-primary px-0.5 text-[10px] font-extrabold leading-none text-primary-foreground"
                        >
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
            </Reveal>

            {/* Result meta + active chips */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/60 px-4 py-3">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                {isLoading ? (
                  <>{t('Loading reports…')} <Loader2 className="h-3.5 w-3.5 animate-spin" /></>
                ) : (
                  <><span className="text-lg font-extrabold text-foreground"><CountUp value={meta?.total ?? 0} /></span> {meta?.total === 1 ? t('report found') : t('reports found')}</>
                )}
                {isFetching && !isLoading && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />}
              </p>
              <Badge variant="secondary" className="rounded-full text-[10px]">{t('Only approved reports are shown')}</Badge>
            </div>

            {activeFilters.length > 0 && (
              <Reveal variant="down" className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{t('Active')}</span>
                {activeFilters.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => removeFilter(key)}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 py-1 pl-3 pr-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15"
                  >
                    {filterLabel(key)}
                    <span className="grid h-5 w-5 place-items-center rounded-full transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><X className="h-3 w-3" /></span>
                  </button>
                ))}
                <Button variant="ghost" size="sm" className="h-auto p-0 text-xs font-bold text-muted-foreground hover:text-primary" onClick={clearFilters}>{t('Clear all')}</Button>
              </Reveal>
            )}

            {/* Results */}
            {isError ? (
              <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
            ) : isLoading ? (
              <div className={cn('grid gap-5', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : '')}>
                {Array.from({ length: 6 }).map((_, index) => <ReportCardSkeleton key={index} />)}
              </div>
            ) : reports.length ? (
              <Stagger className={cn('grid gap-5', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1')} stagger={0.08}>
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
