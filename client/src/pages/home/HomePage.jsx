import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  Activity, AlertTriangle, ArrowRight, ArrowUpRight, CheckCircle2,
  FileCheck2, Layers3, MapPin, Pause, Play, RefreshCw, Search, ShieldCheck, Sparkles, Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';
import { ReportCard } from '@/components/reports/ReportCard.jsx';
import { EmptyState, ReportCardSkeleton } from '@/components/common/StateViews.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import { Reveal, Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { HowItWorks } from '@/components/home/HowItWorks.jsx';
import { useGetPublicStatsQuery } from '@/features/dashboard/dashboardApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { useGetReportsQuery } from '@/features/reports/reportsApi.js';
import { CategoryIcon, cn, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import { t } from '@/utils/localization.js';

const getGallery = () => [
  { src: '/images/tangail-fields.jpg', title: t('Green heart of Tangail'), caption: t('Rice fields stretching across the district') },
  { src: '/images/hero-nature-poster.jpg', title: t('Aerial countryside'), caption: t('The landscape we share and protect') },
  { src: '/images/tangail-misty.jpg', title: t('Misty mornings'), caption: t('Quiet mornings along the beel') },
];

const getHeadline = () => t('See it. Report it.').split(' ');

// The headline reveal is the one orchestrated moment on the page.
const getWordVariants = (reduce) => ({
  hidden: reduce ? { opacity: 0 } : { y: '110%', opacity: 0 },
  visible: reduce
    ? { opacity: 1, transition: { duration: 0.2 } }
    : { y: '0%', opacity: 1, transition: { duration: 1, ease: [0.16, 1, 0.3, 1] } },
});

// Primary pill button with a nested arrow disc.
function PillLink({ to, children, tone = 'light' }) {
  const light = tone === 'light';
  return (
    <Button
      asChild
      size="lg"
      className={cn(
        'group h-14 rounded-full py-0 pl-7 pr-2 text-[15px] font-semibold shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]',
        light ? 'bg-white text-deep hover:bg-white/90' : 'bg-primary text-primary-foreground hover:bg-primary/90',
      )}
    >
      <Link to={to}>
        {children}
        <span className={cn('ml-3 grid h-10 w-10 place-items-center rounded-full transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none', light ? 'bg-deep text-white' : 'bg-white/15 text-white')}>
          <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    </Button>
  );
}

function SectionHeader({ title, description, action }) {
  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 className="text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-6xl">{title}</h2>
        <p className="mt-5 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>
      </div>
      {action}
    </div>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  const gallery = getGallery();
  const headlineOne = getHeadline();
  const heroVideoRef = useRef(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const reduceMotion = useReducedMotion();
  const wordVariants = getWordVariants(reduceMotion);
  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 800], [0, reduceMotion ? 0 : 100]);

  const toggleHeroVideo = () => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => setIsVideoPlaying(false));
    else video.pause();
  };

  const {
    data: statsData, isLoading: statsLoading, isError: statsError,
    error: statsErrorData, refetch: refetchStats,
  } = useGetPublicStatsQuery();
  const { data: categoriesData, isLoading: categoriesLoading } = useGetCategoriesQuery();
  const { data: reportsData, isLoading: reportsLoading } = useGetReportsQuery({ limit: 6, sort: '-createdAt' });

  const stats = statsData?.data || {};
  const categories = (categoriesData?.data || []).filter((category) => !category.parentCategory).slice(0, 6);
  const reports = (reportsData?.data || []).slice(0, 6);

  const statCards = [
    { label: t('Approved reports'), value: stats.approved, icon: FileCheck2 },
    { label: t('Resolved issues'), value: stats.resolved, icon: CheckCircle2 },
    { label: t('In progress'), value: stats.inProgress, icon: Activity },
    { label: t('Active categories'), value: stats.categories, icon: Layers3 },
  ];

  const promises = [
    { icon: ShieldCheck, label: t('Moderated submissions') },
    { icon: Users, label: t('Community powered') },
    { icon: Search, label: t('Searchable & mapped') },
    { icon: Sparkles, label: t('Transparent') },
  ];

  return (
    <div className="relative isolate overflow-hidden">
      {/* ---------------------------------- Hero ---------------------------------- */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-deep">
        <motion.div className="pointer-events-none absolute inset-0 -z-20" style={{ y: heroParallax }}>
          <video
            ref={heroVideoRef}
            className="hero-nature-video h-[115%] w-full object-cover"
            autoPlay muted loop playsInline preload="metadata"
            poster="/images/hero-nature-poster.jpg"
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
          >
            <source src="/videos/bangladesh-nature.mp4" type="video/mp4" />
          </video>
        </motion.div>
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-deep/90 via-deep/50 to-deep/20" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-gradient-to-t from-deep via-deep/70 to-transparent" />

        <div className="container-page pointer-events-none absolute inset-x-0 top-5 z-30 flex justify-end">
          <button
            type="button"
            onClick={toggleHeroVideo}
            aria-pressed={!isVideoPlaying}
            className="focus-ring glass-dark pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-xs font-medium text-white/80 transition hover:text-white sm:w-auto sm:gap-2 sm:px-4"
            aria-label={isVideoPlaying ? t('Pause background video') : t('Play background video')}
          >
            {isVideoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isVideoPlaying ? t('Pause film') : t('Play film')}</span>
          </button>
        </div>

        <div className="container-page relative z-10 grid flex-1 items-center gap-14 pb-12 pt-0 lg:grid-cols-12 lg:gap-16 lg:pt-32">
          <div className="flex min-h-[calc(100svh-4.5rem)] flex-col justify-center text-center lg:col-span-6 lg:block lg:min-h-0 lg:text-left">
            <p className="mb-5 inline-flex items-center justify-center gap-2 self-center text-sm font-medium text-emerald-200/90 lg:mb-7 lg:justify-start lg:self-start">
              <MapPin className="h-4 w-4" /> {t('Built for Tangail, Bangladesh')}
            </p>

            <motion.h1
              initial="hidden"
              animate="visible"
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }}
              className="text-[clamp(2.5rem,11vw,3rem)] font-bold leading-[1.2] tracking-[-0.045em] text-white sm:text-7xl lg:text-[5.75rem]"
            >
              <span className="block">
                {headlineOne.map((word, i) => (
                  <motion.span key={`${word}-${i}`} variants={wordVariants} className="mr-[0.2em] inline-block">{word}</motion.span>
                ))}
              </span>
              <span className="block pb-2">
                <motion.span variants={wordVariants} className="inline-block text-white/45">{t('Improve Tangail.')}</motion.span>
              </span>
            </motion.h1>

            <p className="mt-6 max-w-md text-pretty text-base leading-relaxed text-white/70 sm:text-lg lg:mt-8 mx-auto lg:mx-0">
              {t('Help make Tangail safer, cleaner and better. Report local issues, track progress, and keep your community informed — all in one place.')}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:mt-10 lg:justify-start">
              <PillLink to="/report-issue">{t('Report an issue')}</PillLink>
              <Button asChild variant="ghost" size="lg" className="h-14 rounded-full px-6 text-[15px] text-white hover:bg-white/10 hover:text-white">
                <Link to="/reports">{t('Explore reports')}</Link>
              </Button>
            </div>

            <ul className="mt-9 flex flex-wrap justify-center gap-x-7 gap-y-3 text-sm text-white/60 lg:mt-12 lg:justify-start">
              {promises.map((item) => (
                <li key={item.label} className="flex items-center gap-2">
                  <item.icon className="h-4 w-4 text-emerald-300" aria-hidden /> {item.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Live map: the memorable element of the page */}
          <Reveal variant="scale" delay={0.4} duration={1} className="lg:col-span-6">
            <div className="glass-dark rounded-[2rem] border border-white/15 p-3 shadow-[0_60px_120px_-40px_rgba(0,0,0,0.95)] ring-1 ring-inset ring-white/5">
              <div className="mb-3 flex items-center justify-between gap-4 px-3 pt-2">
                <span className="flex items-center gap-2.5 text-sm font-medium text-white/90">
                  <span className="relative flex h-2 w-2" aria-hidden>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  {t('Live community map')}
                </span>
                <span className="text-sm tabular-nums text-white/60">
                  {statsLoading ? '—' : stats.approved ?? 0} {t('Community reports')}
                </span>
              </div>
              <ReportMap reports={reports} height="440px" className="rounded-3xl" />
              <div className="mt-3 flex items-center justify-between gap-4 px-3 pb-2">
                <p className="text-xs text-white/60">{t('See where approved reports are located across the district.')}</p>
                <Link to="/map" className="focus-ring inline-flex shrink-0 items-center gap-1 rounded text-xs font-semibold text-emerald-300 hover:underline">
                  {t('Explore the map')}<ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Stats live inside the hero as a glass bar */}
        <div id="impact" className="container-page relative z-10 pb-8">
          <dl className="glass-dark grid grid-cols-2 overflow-hidden rounded-3xl border border-white/10 sm:grid-cols-4">
            {statCards.map((stat) => (
              <div key={stat.label} className="border-white/10 p-6 even:border-l sm:border-l sm:first:border-l-0 [&:nth-child(n+3)]:border-t sm:[&:nth-child(n+3)]:border-t-0">
                <dt className="flex items-center gap-2 text-xs font-medium text-white/60">
                  <stat.icon className="h-4 w-4 text-emerald-300" aria-hidden /> {stat.label}
                </dt>
                <dd className="mt-3">
                  {statsLoading || statsError ? (
                    <Skeleton className="h-10 w-16 bg-white/10" />
                  ) : (
                    <span className="text-4xl font-light tabular-nums tracking-tight text-white sm:text-5xl">{Number(stat.value ?? 0).toLocaleString()}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {statsError ? (
        <div className="container-page mt-6">
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t('Live statistics unavailable')}</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              <span>{errorMessage(statsErrorData)} Make sure the API server is running (see README setup).</span>
              <Button variant="outline" size="sm" onClick={() => refetchStats()}><RefreshCw className="h-4 w-4" />{t('Retry')}</Button>
            </AlertDescription>
          </Alert>
        </div>
      ) : (
        <p className="container-page mt-6 text-xs text-muted-foreground">{t('Figures come from reports approved by moderators. Sample data is clearly labelled and not real incidents.')}</p>
      )}

      {/* ------------------------------- Categories ------------------------------- */}
      <section className="container-page py-28 lg:py-40">
        <SectionHeader
          title={<>{t('Every issue has a')} {t('place')}</>}
          description={t('Choose the category that best fits your issue so the right people can find it.')}
          action={<Button asChild variant="outline" className="rounded-full"><Link to="/report-issue">{t('See all categories')}<ArrowRight /></Link></Button>}
        />
        {/* Bento: the first and last tiles are wide; the first is dark for contrast */}
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoriesLoading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className={cn('h-60 rounded-3xl', (i === 0 || i === 5) && 'lg:col-span-2')} />)
            : categories.map((category, index) => {
              const wide = index === 0 || index === 5;
              const dark = index === 0;
              return (
                <Link
                  key={category.id}
                  to={`/reports?category=${category.id}`}
                  className={cn(
                    'group focus-ring relative flex min-h-60 flex-col justify-between gap-10 overflow-hidden rounded-3xl border p-7 transition-colors duration-500 motion-reduce:transition-none',
                    wide && 'lg:col-span-2',
                    dark ? 'border-white/10 bg-deep text-white' : 'border-border/60 bg-card hover:border-primary/40 hover:bg-primary/[0.03]',
                  )}
                >
                  <div className="flex items-start justify-between">
                    <span className={cn('grid h-12 w-12 place-items-center rounded-2xl', dark ? 'bg-white/10 text-emerald-300' : 'bg-primary/10 text-primary')}>
                      <CategoryIcon name={category.icon} className="h-5 w-5" />
                    </span>
                    <span className={cn('grid h-10 w-10 place-items-center rounded-full border transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none', dark ? 'border-white/20 text-white' : 'border-border text-muted-foreground group-hover:text-primary')}>
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div>
                    <p className="text-xl font-semibold leading-tight tracking-tight">{t(category.name)}</p>
                    <p className={cn('mt-2 line-clamp-2 max-w-sm text-sm leading-relaxed', dark ? 'text-white/65' : 'text-muted-foreground')}>{t(category.description || 'View reports in this category')}</p>
                  </div>
                </Link>
              );
            })}
        </div>
      </section>

      {/* ----------------------------- Recent reports ----------------------------- */}
      <section className="border-y border-border/60 bg-muted/40 py-28 lg:py-40">
        <div className="container-page">
          <SectionHeader
            title={<>{t('Stories of')} {t('change')}</>}
            description={t('Real updates from neighbours across Tangail, approved by our moderators.')}
            action={<Button asChild variant="outline" className="rounded-full"><Link to="/reports">{t('Browse all reports')}<ArrowRight /></Link></Button>}
          />
          {reportsLoading ? (
            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <ReportCardSkeleton key={i} />)}</div>
          ) : reports.length ? (
            <Stagger className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
              {reports.slice(0, 3).map((report) => <StaggerItem key={report.id} className="h-full"><ReportCard report={report} /></StaggerItem>)}
            </Stagger>
          ) : (
            <div className="mt-16">
              <EmptyState
                title={t('No approved reports yet')}
                description={t('Once moderators approve the first submissions, they will appear here and on the map.')}
                action={<Button asChild><Link to="/report-issue">{t('Be the first to report')}</Link></Button>}
              />
            </div>
          )}
        </div>
      </section>

      {/* ----------------------------- How it works ------------------------------ */}
      <HowItWorks />

      {/* -------------------------------- Gallery -------------------------------- */}
      <section className="container-page pb-28 lg:pb-40">
        <SectionHeader
          title={<>{t('The landscape we call')} {t('home')}</>}
          description={t('A glimpse of the green fields, waterways and quiet mornings that make this place worth caring for.')}
        />
        <Stagger className="mt-16 grid gap-4 md:grid-cols-4 md:grid-rows-2" stagger={0.1}>
          {gallery.map((photo, index) => (
            <StaggerItem key={photo.src} className={index === 0 ? 'md:col-span-2 md:row-span-2' : 'md:col-span-2'}>
              <figure className={cn('image-zoom relative overflow-hidden rounded-3xl', index === 0 ? 'h-96 md:h-full md:min-h-[34rem]' : 'h-64 md:h-full')}>
                <img src={photo.src} alt={photo.title} loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/10 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-7 text-white">
                  <p className="text-xl font-semibold tracking-tight">{photo.title}</p>
                  <p className="mt-1 text-sm text-white/70">{photo.caption}</p>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ---------------------------------- CTA ---------------------------------- */}
      <section className="container-page pb-20 lg:pb-28">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-deep px-7 py-24 text-white sm:px-16 lg:py-36">
          <img src="/images/tangail-misty.jpg" alt="" aria-hidden loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep/95 via-deep/75 to-deep/30" />
          <div className="max-w-3xl">
            <h2 className="text-balance text-5xl font-medium leading-[1] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              {t('Every report makes Tangail a little')} {t('better')}
            </h2>
            <p className="mt-8 max-w-xl text-pretty text-base leading-relaxed text-white/70 sm:text-lg">
              {t('Your observation can help neighbours avoid a hazard, prompt a fix, and build a clearer picture of what our community needs. Reports are never published without moderation.')}
            </p>
            <div className="mt-12 flex flex-wrap items-center gap-4">
              <PillLink to="/report-issue">{t('Submit a report')}</PillLink>
              <Button asChild variant="ghost" size="lg" className="h-14 rounded-full px-6 text-[15px] text-white hover:bg-white/10 hover:text-white"><Link to="/map">{t('Explore the map')}</Link></Button>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------ Safety notice ----------------------------- */}
      <section className="container-page pb-20 lg:pb-28">
        <div role="note" className="flex gap-4 rounded-2xl border border-amber-300/50 border-l-4 border-l-amber-500 bg-amber-50/60 p-5 text-sm text-amber-900 sm:p-6 dark:border-amber-500/20 dark:border-l-amber-500 dark:bg-amber-950/20 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden />
          <div>
            <p className="font-semibold">{t('Tangail Watch is not an emergency service')}</p>
            <p className="mt-1 max-w-3xl leading-relaxed text-amber-900/80 dark:text-amber-200/80">{t('For emergencies or situations requiring immediate help, contact the appropriate emergency services or local authorities directly. Reports here are community observations and are not verified facts. We do not encourage confrontation or the public identification of individuals.')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}