import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  Activity, AlertTriangle, ArrowRight, ArrowUpRight, CheckCircle2,
  Eye, FileCheck2, Info, Layers3, MapPin, RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';
import { ReportCard } from '@/components/reports/ReportCard.jsx';
import { EmptyState, ReportCardSkeleton } from '@/components/common/StateViews.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import { Reveal, Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { HowItWorks } from '@/components/home/HowItWorks.jsx';
import { CategoriesSection } from '@/components/home/CategoriesSection.jsx';
import { useGetPublicStatsQuery } from '@/features/dashboard/dashboardApi.js';
import { useGetReportsQuery } from '@/features/reports/reportsApi.js';
import { cn, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import { t } from '@/utils/localization.js';

const getGallery = () => [
  { src: '/images/tangail-fields.jpg', title: t('Green heart of Tangail'), caption: t('Rice fields stretching across the district') },
  { src: '/images/hero-nature-poster.jpg', title: t('Aerial countryside'), caption: t('The landscape we share and protect') },
  { src: '/images/tangail-misty.jpg', title: t('Misty mornings'), caption: t('Quiet mornings along the beel') },
];

// Soft green light trails echo the curves in the hero artwork.
function HeroGlow() {
  return (
    <svg className="hero-trail-pulse pointer-events-none absolute inset-0 -z-10 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="hero-trail" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#49f26a" stopOpacity="0" />
          <stop offset="45%" stopColor="#49f26a" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#a8ff8a" stopOpacity="0" />
        </linearGradient>
        <filter id="hero-trail-blur"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <path d="M-120 90 C 200 -60, 470 120, 610 420 S 780 820, 1280 940" stroke="url(#hero-trail)" strokeWidth="80" fill="none" filter="url(#hero-trail-blur)" opacity="0.35" />
      <path d="M-120 90 C 200 -60, 470 120, 610 420 S 780 820, 1280 940" stroke="url(#hero-trail)" strokeWidth="2" fill="none" opacity="0.5" />
      <path d="M-120 790 C 260 610, 500 850, 820 720 S 1200 590, 1560 760" stroke="url(#hero-trail)" strokeWidth="80" filter="url(#hero-trail-blur)" fill="none" opacity="0.3" />
      <path d="M-120 790 C 260 610, 500 850, 820 720 S 1200 590, 1560 760" stroke="url(#hero-trail)" strokeWidth="2" fill="none" opacity="0.45" />
    </svg>
  );
}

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
        'group h-14 rounded-full py-0 pl-7 pr-2 text-[15px] font-semibold shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] bg-primary text-primary-foreground hover:bg-primary/90',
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
  const { t, formatNumber } = useLanguage();
  const gallery = getGallery();
  const headline = t('See it. Report it.');
  const improveLine = t('Improve Tangail.');
  const districtName = t('Tangail');
  const improveSegments = improveLine.split(' ').reduce((segments, word) => {
    if (word.startsWith(districtName)) {
      segments.push({ text: word, accent: true });
      return segments;
    }
    const previous = segments[segments.length - 1];
    if (previous && !previous.accent) previous.text = `${previous.text} ${word}`;
    else segments.push({ text: word, accent: false });
    return segments;
  }, []);
  const reduceMotion = useReducedMotion();
  const wordVariants = getWordVariants(reduceMotion);
  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 800], [0, reduceMotion ? 0 : 100]);

  const {
    data: statsData, isLoading: statsLoading, isError: statsError,
    error: statsErrorData, refetch: refetchStats,
  } = useGetPublicStatsQuery();
  const { data: reportsData, isLoading: reportsLoading } = useGetReportsQuery({ limit: 6, sort: '-createdAt' });

  const stats = statsData?.data || {};
  const reports = (reportsData?.data || []).slice(0, 6);

  const statCards = [
    { label: t('Approved reports'), value: stats.approved, icon: FileCheck2 },
    { label: t('Resolved issues'), value: stats.resolved, icon: CheckCircle2 },
    { label: t('In progress'), value: stats.inProgress, icon: Activity },
    { label: t('Active categories'), value: stats.categories, icon: Layers3 },
  ];

  return (
    <div className="relative isolate overflow-hidden">
      {/* ---------------------------------- Hero ---------------------------------- */}
      <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] flex-col overflow-hidden bg-deep">
        <motion.div className="pointer-events-none absolute inset-0 -z-30" style={{ y: heroParallax }}>
          <img
            src="/images/hero-monument.jpg"
            alt=""
            aria-hidden="true"
            onError={(event) => { event.currentTarget.src = '/images/tangail-landscape.jpg'; }}
            className="hero-drift h-[115%] w-full object-cover object-center"
          />
        </motion.div>
        <div className="pointer-events-none absolute inset-0 -z-20 bg-gradient-to-r from-[#041b14]/92 via-[#06281e]/60 to-[#06281e]/10" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-1/2 bg-gradient-to-t from-[#03150f] via-[#03150f]/70 to-transparent" />
        <div aria-hidden="true" className="hero-glow-orb pointer-events-none absolute -left-24 top-1/4 -z-10 h-96 w-96 rounded-full bg-primary/15 blur-3xl" />
        <div aria-hidden="true" className="hero-glow-orb pointer-events-none absolute -right-20 bottom-4 -z-10 h-[28rem] w-[28rem] rounded-full bg-emerald-400/10 blur-3xl" style={{ animationDelay: '-6s' }} />
        <HeroGlow />

        <div className="container-page relative z-10 flex flex-1 flex-col py-10 lg:py-30">
          <div className="grid flex-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="text-center lg:text-left">
              <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-200/90 sm:mb-6">
                <MapPin className="h-4 w-4" /> {t('Tangail, Bangladesh')}
              </p>

              <motion.h1
                initial="hidden"
                animate="visible"
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }}
                className="text-balance text-[clamp(1.95rem,8.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.045em] text-white sm:text-[clamp(2.6rem,5.2vw,3.6rem)] sm:leading-[1.02] lg:text-[clamp(2.75rem,3.7vw,4.25rem)] lg:leading-[0.99]"
              >
                <motion.span variants={wordVariants} className="block text-balance">{headline}</motion.span>
                <motion.span variants={wordVariants} className="block text-balance">
                  {improveSegments.map((segment, index) => (
                    <Fragment key={`${segment.text}-${index}`}>
                      {segment.accent ? (
                        <span className="relative isolate inline-block px-[0.14em] leading-none">
                          <span aria-hidden="true" className="absolute -inset-x-[0.04em] -inset-y-[0.06em] -rotate-[1.5deg] rounded-[0.06em] bg-primary shadow-[0_24px_55px_-22px_rgba(57,211,83,0.85)]" />
                          <span className="relative text-white">{segment.text}</span>
                        </span>
                      ) : (
                        <span>{segment.text}</span>
                      )}
                      {index < improveSegments.length - 1 ? ' ' : null}
                    </Fragment>
                  ))}
                </motion.span>
              </motion.h1>

              <p className="mx-auto mt-5 max-w-lg text-pretty text-base leading-[1.8] text-white/65 sm:mt-7 sm:text-lg lg:mx-0">
                {t('Help make Tangail safer, cleaner and better. Report local issues, track progress, and keep your community informed — all in one place.')}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-4 sm:mt-9 lg:justify-start">
                <Button asChild className="group h-14 rounded-full bg-primary pl-7 pr-2 text-[15px] font-semibold text-white shadow-[0_20px_45px_-15px_rgba(57,211,83,0.65)] hover:bg-primary/90">
                  <Link to="/report-issue">
                    {t('Report an issue')}
                    <span className="ml-4 grid h-10 w-10 place-items-center rounded-full bg-[#052a1b] text-white transition-transform duration-500 group-hover:translate-x-1 motion-reduce:transition-none">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-14 rounded-full border-white/25 bg-white/5 px-7 text-[15px] font-semibold text-white hover:bg-white/10 hover:text-white">
                  <Link to="/reports"><Eye className="h-4 w-4" />{t('View details')}</Link>
                </Button>
              </div>
            </div>

            {/* Live map: the memorable element of the page */}
            <Reveal variant="scale" delay={0.4} duration={1}>
              <div className="rounded-[26px] border border-white/15 bg-[#06281e]/55 p-3 shadow-[0_60px_120px_-40px_rgba(0,0,0,0.95)] ring-1 ring-inset ring-white/5 backdrop-blur-2xl">
                <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                  <span className="flex items-center gap-2.5 text-sm font-medium text-white/90">
                    <span className="relative flex h-2 w-2" aria-hidden>
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    {t('Live community map')}
                  </span>
                  <span className="text-sm tabular-nums text-white/60">
                    {statsLoading ? '—' : formatNumber(stats.approved ?? 0)} {t('Community reports')}
                  </span>
                </div>
                <ReportMap reports={reports} height="340px" className="rounded-2xl" />
                <div className="mt-2.5 flex items-center justify-between gap-4 px-3 pb-2">
                  <p className="flex items-center gap-2 text-xs text-white/55">
                    <Info className="h-3.5 w-3.5 shrink-0" aria-hidden />{t('See where approved reports are located across the district.')}
                  </p>
                  <Link to="/map" className="focus-ring inline-flex shrink-0 items-center gap-1 rounded text-xs font-semibold text-emerald-300 hover:underline">
                    {t('Explore the map')}<ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Stats live inside the hero as a glass bar */}
          <div id="impact" className="relative z-10 mx-auto mt-8 w-full max-w-7xl lg:mt-10">
            <dl className="glass-dark grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 sm:grid-cols-4">
              {statCards.map((stat) => (
                <div key={stat.label} className="border-border/10 p-6 even:border-l sm:border-l sm:first:border-l-0 [&:nth-child(n+3)]:border-t sm:[&:nth-child(n+3)]:border-t-0">
                  <dt className="flex items-center gap-2 text-xs font-medium text-white/60">
                    <stat.icon className="h-4 w-4 text-emerald-300" aria-hidden /> {stat.label}
                  </dt>
                  <dd className="mt-3">
                    {statsLoading || statsError ? (
                      <Skeleton className="h-10 w-16 bg-white/10" />
                    ) : (
                      <span className="text-4xl font-medium tabular-nums tracking-tight text-white sm:text-5xl">{formatNumber(stat.value ?? 0)}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {statsError && (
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
      )}

      {/* ------------------------------- Categories ------------------------------- */}
      <CategoriesSection />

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