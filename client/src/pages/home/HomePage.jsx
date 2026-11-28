import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Eye,
  FileCheck2,
  Layers3,
  Leaf,
  MapPin,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';
import { ReportCard } from '@/components/reports/ReportCard.jsx';
import { EmptyState, ReportCardSkeleton } from '@/components/common/StateViews.jsx';
import { ReportMap } from '@/components/maps/ReportMap.jsx';
import { Reveal, Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { CountUp } from '@/components/common/CountUp.jsx';
import { SectionHeading } from '@/components/common/SectionHeading.jsx';
import { useGetPublicStatsQuery } from '@/features/dashboard/dashboardApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { useGetReportsQuery } from '@/features/reports/reportsApi.js';
import { CategoryIcon, cn, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import { t } from '@/utils/localization.js';

// Built inside the component so switching language updates them immediately.
const getSteps = () => [
  { icon: Eye, title: t('Spot an issue'), description: t('Notice a problem in your neighbourhood — a damaged road, blocked drain, or safety concern.') },
  { icon: Camera, title: t('Submit a report'), description: t('Add photos, a description and a location. Sensitive issues can be submitted privately.') },
  { icon: ClipboardCheck, title: t('Moderators review'), description: t('Our team checks each submission before it becomes visible to the community.') },
  { icon: Activity, title: t('Track progress'), description: t('Follow status changes from verification through to resolution on your dashboard.') },
  { icon: CheckCircle2, title: t('See the result'), description: t('Approved reports and resolution updates stay visible so the community stays informed.') },
];

const getGallery = () => [
  { src: '/images/tangail-fields.jpg', title: t('Green heart of Tangail'), caption: t('Rice fields stretching across the district') },
  { src: '/images/hero-nature-poster.jpg', title: t('Aerial countryside'), caption: t('The landscape we share and protect') },
  { src: '/images/tangail-misty.jpg', title: t('Misty mornings'), caption: t('Quiet mornings along the beel') },
];

const getHeadline = () => t('See it. Report it.').split(' ');
const wordVariants = {
  hidden: { y: '115%', opacity: 0 },
  visible: { y: '0%', opacity: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
};

export default function HomePage() {
  const { t } = useLanguage();
  const steps = getSteps();
  const gallery = getGallery();
  const headlineOne = getHeadline();
  const heroVideoRef = useRef(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 700], [0, 110]);

  const toggleHeroVideo = () => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => setIsVideoPlaying(false));
    } else {
      video.pause();
    }
  };

  const {
    data: statsData,
    isLoading: statsLoading,
    isError: statsError,
    error: statsErrorData,
    refetch: refetchStats,
  } = useGetPublicStatsQuery();
  const { data: categoriesData, isLoading: categoriesLoading } = useGetCategoriesQuery();
  const { data: reportsData, isLoading: reportsLoading } = useGetReportsQuery({ limit: 6, sort: '-createdAt' });

  const stats = statsData?.data || {};
  const categories = (categoriesData?.data || []).filter((category) => !category.parentCategory).slice(0, 6);
  const reports = (reportsData?.data || []).slice(0, 6);

  const statCards = [
    { label: t("Approved reports"), value: stats.approved, icon: FileCheck2, tone: 'text-emerald-700 bg-emerald-100' },
    { label: t("Resolved issues"), value: stats.resolved, icon: CheckCircle2, tone: 'text-teal-700 bg-teal-100' },
    { label: t("In progress"), value: stats.inProgress, icon: Activity, tone: 'text-amber-700 bg-amber-100' },
    { label: t("Active categories"), value: stats.categories, icon: Layers3, tone: 'text-sky-700 bg-sky-100' },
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
      <section className="relative isolate overflow-hidden border-b border-border/60 bg-deep">
        {/* Nature film with subtle parallax */}
        <motion.div className="pointer-events-none absolute inset-0 -z-20" style={{ y: heroParallax }}>
          <div className="hero-nature-bg absolute inset-0">
            <video
              ref={heroVideoRef}
              className="hero-nature-video h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/images/hero-nature-poster.jpg"
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              <source src="/videos/bangladesh-nature.mp4" type="video/mp4" />
            </video>
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/80 to-background/55 sm:bg-gradient-to-r sm:from-background/95 sm:via-background/70 sm:to-background/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
        </motion.div>

        {/* Ambient light and texture */}
        <div className="pointer-events-none absolute -right-40 top-10 -z-10 h-[30rem] w-[30rem] animate-float-slow rounded-full bg-emerald-400/25 blur-[110px]" />
        <div className="pointer-events-none absolute -left-40 bottom-0 -z-10 h-96 w-96 animate-float rounded-full bg-amber-300/20 blur-[100px]" />
        <div className="grid-pattern pointer-events-none absolute inset-0 -z-10 opacity-60" />
        <div className="noise-layer pointer-events-none absolute inset-0 -z-10 opacity-40" />

        <div className="container-page pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-end">
          <button
            type="button"
            onClick={toggleHeroVideo}
            className="hero-video-toggle focus-ring glass pointer-events-auto inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-semibold text-foreground/80 shadow-sm transition hover:text-primary"
            aria-label={isVideoPlaying ? t("Pause background video") : t("Play background video")}
          >
            {isVideoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isVideoPlaying ? t("Pause film") : t("Play film")}
          </button>
        </div>

        <div className="container-page relative z-10 grid gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24">
          {/* Copy */}
          <div className="flex flex-col items-start">
            <Reveal variant="down" duration={0.7}>
              <div className="glass mb-7 inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <Leaf className="h-3.5 w-3.5" />{t("Built for Tangail, Bangladesh")}
              </div>
            </Reveal>

            <motion.h1
              initial="hidden"
              animate="visible"
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.085, delayChildren: 0.15 } } }}
              className="max-w-2xl text-[2.6rem] font-extrabold leading-[1.06] tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]"
            >
              <motion.span className="block overflow-hidden pb-1" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.085 } } }}>
                {headlineOne.map((word, wordIndex) => (
                  <motion.span key={`${word}-${wordIndex}`} variants={wordVariants} className="mr-[0.22em] inline-block">
                    {word}
                  </motion.span>
                ))}
              </motion.span>
              <motion.span className="block overflow-hidden pb-2" variants={{ hidden: {}, visible: { transition: { delayChildren: 0.35 } } }}>
                <motion.span variants={wordVariants} className="text-gradient relative inline-block">
                  {t("Improve Tangail.")}
                  <span className="pointer-events-none absolute -bottom-2 left-1/2 h-3 w-3/4 -translate-x-1/2 rounded-full bg-primary/25 blur-xl" />
                </motion.span>
              </motion.span>
            </motion.h1>

            <Reveal delay={0.5}>
              <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">{t("Help make Tangail safer, cleaner and better. Report local issues, track progress, and keep your community informed — all in one place.")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full">
                  <Link to="/report-issue">{t("Report an issue")}<ArrowRight className="transition-transform group-hover:translate-x-1" /></Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-full">
                  <Link to="/reports">{t("Explore reports")}<ArrowUpRight className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
                </Button>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted-foreground">
                {promises.slice(0, 3).map((item) => (
                  <span key={item.label} className="inline-flex items-center gap-2"><item.icon className="h-4 w-4 text-primary" />{item.label}</span>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.75} variant="fade" className="mt-12 hidden lg:block">
              <a href="#impact" className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-primary">
                {t("Scroll to explore")}
                <span className="grid h-6 w-6 place-items-center rounded-full border border-border/70 transition-colors group-hover:border-primary/40">
                  <ChevronDown className="h-3.5 w-3.5 animate-bounce transition-transform group-hover:translate-y-0.5" />
                </span>
              </a>
            </Reveal>
          </div>

          {/* Map showcase */}
          <Reveal variant="scale" delay={0.25} duration={0.85} className="relative">
            <div className="pointer-events-none absolute -inset-8 hidden rounded-full border border-dashed border-primary/25 animate-spin-slow lg:block" />
            <div className="glass relative rounded-[1.85rem] p-3.5 shadow-[0_30px_70px_-35px_rgba(6,78,59,0.55)]">
              <div className="mb-3 flex items-center justify-between gap-3 px-1.5">
                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  <Radio className="h-3.5 w-3.5 text-primary" />{t("Live community map")}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />{t("Live")}
                </span>
              </div>
              <ReportMap reports={reports} height="340px" className="rounded-2xl" />
              <div className="mt-3 flex items-center justify-between px-1.5 pb-0.5">
                <p className="text-[11px] text-muted-foreground">{t("See where approved reports are located across the district.")}</p>
                <Link to="/map" className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline">{t("Explore the map")}<ArrowUpRight className="h-3 w-3" /></Link>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="glass absolute -bottom-7 -left-4 hidden w-56 rounded-2xl p-4 shadow-xl sm:block"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/12 text-primary"><Camera className="h-5 w-5" /></div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">{t("Community reports")}</p>
                  <p className="text-xl font-bold tabular-nums">{statsLoading ? '—' : stats.approved ?? 0}</p>
                </div>
              </div>
            </motion.div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------- Stats --------------------------------- */}
      <section className="container-page relative z-20 -mt-9">
        <Stagger className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {statCards.map((stat) => (
            <StaggerItem key={stat.label}>
              <div className="premium-card group relative overflow-hidden rounded-2xl p-5">
                <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" />
                <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl transition-transform duration-700 group-hover:scale-150" />
                <div className="relative flex items-center gap-4">
                  <div className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-xl', stat.tone)}><stat.icon className="h-5 w-5" /></div>
                  <div className="min-w-0">
                    <div className="text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
                      {statsLoading ? <Skeleton className="h-8 w-12" /> : statsError ? '—' : <CountUp value={stat.value ?? 0} />}
                    </div>
                    <p className="truncate text-xs font-medium text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        {statsError ? (
          <Alert variant="warning" className="mt-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t("Live statistics unavailable")}</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              <span>{errorMessage(statsErrorData)} Make sure the API server is running (see README setup).</span>
              <Button variant="outline" size="sm" onClick={() => refetchStats()}><RefreshCw className="h-4 w-4" />{t("Retry")}</Button>
            </AlertDescription>
          </Alert>
        ) : (
          <p className="mt-4 text-center text-[11px] text-muted-foreground">{t("Figures come from reports approved by moderators. Sample data is clearly labelled and not real incidents.")}</p>
        )}
      </section>

      {/* ------------------------------ Promise strip ------------------------------ */}
      <section className="container-page pt-12">
        <Reveal variant="down">
          <div className="glass flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-full px-6 py-3.5 text-xs font-semibold text-muted-foreground">
            {promises.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-2"><item.icon className="h-3.5 w-3.5 text-primary" />{item.label}</span>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ------------------------------- Categories ------------------------------- */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading
          eyebrow={t("What you can report")}
          title={<>{t("Every issue has a")}{' '}<span className="text-gradient">{t("place")}</span></>}
          description={t("Choose the category that best fits your issue so the right people can find it.")}
          action={<Button asChild variant="ghost" className="rounded-full"><Link to="/report-issue">{t("See all categories")}<ArrowRight /></Link></Button>}
        />
        <Stagger className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categoriesLoading
            ? Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-2xl" />)
            : categories.map((category) => (
                <StaggerItem key={category.id}>
                  <Link to={`/reports?category=${category.id}`} className="group block h-full">
                    <div className="premium-card relative flex h-full flex-col gap-4 overflow-hidden p-4">
                      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/10 blur-xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                      <div className="relative flex items-start justify-between">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary transition-all duration-500 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-[0_10px_24px_-8px_rgba(5,110,75,0.7)]">
                          <CategoryIcon name={category.icon} className="h-5 w-5" />
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary group-hover:opacity-100" />
                      </div>
                      <div className="relative">
                        <p className="text-sm font-semibold leading-tight">{category.name}</p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{category.description || t("View reports in this category")}</p>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
        </Stagger>
      </section>

      {/* ----------------------------- Recent reports ----------------------------- */}
      <section className="relative border-y border-border/60 bg-muted/35 py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0 grid-pattern opacity-30" />
        <div className="container-page relative">
          <SectionHeading
            eyebrow={t("Latest from the community")}
            title={<>{t("Stories of")}{' '}<span className="text-gradient">{t("change")}</span></>}
            description={t("Real updates from neighbours across Tangail, approved by our moderators.")}
            action={<Button asChild variant="outline" className="rounded-full"><Link to="/reports">{t("Browse all reports")}<ArrowRight /></Link></Button>}
          />
          {reportsLoading ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <ReportCardSkeleton key={i} />)}</div>
          ) : reports.length ? (
            <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
              {reports.slice(0, 3).map((report) => <StaggerItem key={report.id} className="h-full"><ReportCard report={report} /></StaggerItem>)}
            </Stagger>
          ) : (
            <div className="mt-10">
              <EmptyState
                title={t("No approved reports yet")}
                description={t("Once moderators approve the first submissions, they will appear here and on the map.")}
                action={<Button asChild><Link to="/report-issue">{t("Be the first to report")}</Link></Button>}
              />
            </div>
          )}
        </div>
      </section>

      {/* ----------------------------- How it works ------------------------------ */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading
          eyebrow={t("Simple and transparent")}
          title={<>{t("From observation to")}{' '}<span className="text-gradient">{t("impact")}</span></>}
          description={t("From first observation to community update, every step is visible.")}
          align="center"
        />
        <div className="relative mt-14">
          {/* Desktop timeline rail */}
          <div className="pointer-events-none absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent md:block" />

          <Stagger className="grid gap-10 md:grid-cols-5 md:gap-4" stagger={0.12}>
            {steps.map((step, index) => (
              <StaggerItem key={step.title} className="relative flex items-start gap-4 text-left md:block md:text-center">
                {index < steps.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute left-6 top-12 h-[calc(100%-0.5rem)] w-px -translate-x-1/2 bg-gradient-to-b from-primary/30 to-primary/15 md:hidden"
                  />
                )}
                <div className="group relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-card text-primary shadow-sm ring-1 ring-primary/20 transition-all duration-500 hover:scale-110 hover:ring-primary/50 md:mx-auto md:mb-5">
                  <span className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5" />
                  <span className="pointer-events-none absolute -inset-2 -z-10 rounded-3xl bg-primary/10 opacity-0 blur-lg transition-opacity duration-500 group-hover:opacity-100" />
                  <step.icon className="relative h-5 w-5" />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-primary to-emerald-700 text-[10px] font-bold text-primary-foreground shadow">{index + 1}</span>
                </div>
                <div className="min-w-0 rounded-xl px-1 py-1 transition-colors duration-300 md:-mx-2 md:px-2 md:py-3 md:hover:bg-card/70">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary/80">{t('Step')} {index + 1}</p>
                  <h3 className="text-sm font-bold">{step.title}</h3>
                  <p className="mt-2 max-w-[15rem] text-xs leading-relaxed text-muted-foreground md:mx-auto">{step.description}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* -------------------------------- Gallery -------------------------------- */}
      <section className="container-page pb-16 lg:pb-24">
        <SectionHeading
          eyebrow={t("Rooted in Tangail")}
          title={<>{t("The landscape we call")}{' '}<span className="text-gradient">{t("home")}</span></>}
          description={t("A glimpse of the green fields, waterways and quiet mornings that make this place worth caring for.")}
          align="center"
        />
        <Stagger className="mt-10 grid gap-4 md:grid-cols-4 md:grid-rows-2" stagger={0.1}>
          {gallery.map((photo, index) => (
            <StaggerItem key={photo.src} className={index === 0 ? 'md:col-span-2 md:row-span-2' : 'md:col-span-2'}>
              <div className={cn('image-zoom group relative overflow-hidden rounded-2xl border border-border/60 shadow-sm', index === 0 ? 'h-64 md:h-full' : 'h-56 md:h-full')}>
                <img src={photo.src} alt={photo.title} loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-left">
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                    <MapPin className="h-3 w-3" /> {t('Tangail')}
                  </div>
                  <p className="text-sm font-bold text-white">{photo.title}</p>
                  <p className="mt-0.5 text-xs text-white/70">{photo.caption}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* --------------------------- Community impact ---------------------------- */}
      <section id="impact" className="container-page pb-16 lg:pb-24">
        <Reveal variant="scale">
          <div className="gradient-mesh-dark animate-gradient relative isolate overflow-hidden rounded-[2rem] bg-deep px-6 py-14 text-center text-white sm:px-12 lg:py-20">
            <div className="noise-layer -z-10" />
            <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 animate-pulse-glow rounded-full bg-emerald-400/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 -right-20 -z-10 h-80 w-80 animate-float rounded-full bg-amber-300/25 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_120%,rgba(5,150,105,0.35),transparent_60%)]" />
            <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/50 to-transparent" />
            <div className="relative mx-auto max-w-2xl">
              <div className="glass-dark mx-auto mb-5 grid h-12 w-12 place-items-center rounded-2xl"><Sparkles className="h-5 w-5" /></div>
              <h2 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{t("Every report makes Tangail a little")}<span className="text-gradient-light">{t("better")}</span>
              </h2>
              <p className="mt-4 text-pretty text-sm leading-relaxed text-white/70 sm:text-base">{t("Your observation can help neighbours avoid a hazard, prompt a fix, and build a clearer picture of what our community needs. Reports are never published without moderation.")}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg" className="rounded-full bg-white text-deep shadow-lg hover:bg-white/90"><Link to="/report-issue">{t("Submit a report")}<ArrowRight /></Link></Button>
                <Button asChild variant="outline" size="lg" className="rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link to="/map">{t("Explore the map")}</Link></Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ------------------------------ Safety notice ----------------------------- */}
      <section className="container-page pb-16 lg:pb-24">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-2xl border-amber-300/60 p-5 text-sm text-amber-900 sm:p-6 dark:text-amber-200">
            <div className="pointer-events-none absolute -left-10 -top-10 h-32 w-32 rounded-full bg-amber-300/20 blur-2xl" />
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100 dark:bg-amber-900/40"><AlertTriangle className="h-5 w-5" /></div>
              <div>
                <p className="font-bold">{t("Tangail Watch is not an emergency service")}</p>
                <p className="mt-1 leading-relaxed text-amber-900/75 dark:text-amber-200/75">{t("For emergencies or situations requiring immediate help, contact the appropriate emergency services or local authorities directly. Reports here are community observations and are not verified facts. We do not encourage confrontation or the public identification of individuals.")}</p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
