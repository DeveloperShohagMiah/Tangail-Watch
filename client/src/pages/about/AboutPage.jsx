import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileCheck2,
  Handshake,
  Leaf,
  Lock,
  Mail,
  MapPin,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Reveal, Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { SectionHeading } from '@/components/common/SectionHeading.jsx';
import { CountUp } from '@/components/common/CountUp.jsx';
import { useGetPublicStatsQuery } from '@/features/dashboard/dashboardApi.js';
import { cn } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';

const renderIcon = (Icon, className) => React.createElement(Icon, { className, 'aria-hidden': true });

const getSections = (t) => [
  {
    id: 'guidelines',
    icon: Users,
    title: t('Community guidelines'),
    content: [
      t('Report what you personally observed. Do not present rumours as facts.'),
      t('Describe the issue, not people. Never post names, phone numbers, or other personal information about individuals.'),
      t('Do not encourage confrontation with anyone. Let moderators and the appropriate authorities handle concerns.'),
      t('Use sensitive/private visibility for suspected violations. These are unverified allegations, not established facts.'),
      t('Do not submit duplicate reports. If you notice one, flag it instead.'),
    ],
  },
  {
    id: 'privacy',
    icon: Lock,
    title: t('Privacy policy'),
    content: [
      t('We collect only the information needed to run the platform: your name, email, optional profile details, and the reports you submit.'),
      t('Passwords are hashed and never stored in readable form. Session tokens are kept in HTTP-only cookies, not browser storage.'),
      t('Sensitive reports are restricted to authorised reviewers and their precise coordinates are masked on public surfaces.'),
      t('Internal moderation notes are never exposed through public APIs.'),
      t('You may update your profile, change your password, or request account deletion from your dashboard settings.'),
    ],
  },
  {
    id: 'terms',
    icon: Scale,
    title: t('Terms of use'),
    content: [
      t('Tangail Watch is provided for community civic reporting. Use it responsibly and lawfully.'),
      t('Submissions are community observations and are not verified facts or official records.'),
      t('Moderators may approve, reject, archive, or restrict any submission at their discretion.'),
      t('You must not submit content that is defamatory, hateful, or includes personal identifying information about others.'),
      t('We may suspend accounts that repeatedly violate these terms.'),
    ],
  },
  {
    id: 'safety',
    icon: AlertTriangle,
    title: t('Safety & emergencies'),
    content: [
      t('Tangail Watch is not an emergency service. It is not monitored for immediate threats.'),
      t('For emergencies, contact the appropriate emergency services or local authorities directly.'),
      t('Do not put yourself at risk to photograph or report an issue.'),
      t('If a situation is dangerous, prioritise your safety and report it afterwards if appropriate.'),
    ],
  },
  {
    id: 'disclaimer',
    icon: ShieldCheck,
    title: t('Disclaimer'),
    content: [
      t('Tangail Watch is an independent community initiative. It is not affiliated with, endorsed by, or operated by any government authority.'),
      t('Reports reflect the observations of community members. Verification is limited and no guarantee of accuracy is provided.'),
      t('Publication of a report does not imply that an allegation has been proven.'),
    ],
  },
  {
    id: 'contact',
    icon: Mail,
    title: t('Contact'),
    content: [
      t('For questions, feedback, or moderation requests, use the in-app “Report inappropriate” action on a report, or contact the platform administrator through the details published by your community organisation.'),
      t('We do not publish a public email address in this demo to avoid unsolicited mail. Deployment operators should add their contact details here.'),
    ],
  },
];

const getValues = (t) => [
  {
    icon: Eye,
    title: t('Transparent'),
    description: t('Status updates and resolution notes keep the community informed.'),
    tone: 'from-emerald-500/20 to-emerald-500/0 text-emerald-700',
  },
  {
    icon: ShieldCheck,
    title: t('Responsible'),
    description: t('Every report is moderated before publication. Sensitive reports stay private.'),
    tone: 'from-sky-500/20 to-sky-500/0 text-sky-700',
  },
  {
    icon: Handshake,
    title: t('Community-led'),
    description: t('Built for the people of Tangail, by concerned citizens.'),
    tone: 'from-amber-500/20 to-amber-500/0 text-amber-700',
  },
];

export default function AboutPage() {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = React.useState(0);
  const sections = React.useMemo(() => getSections(t), [t]);
  const values = React.useMemo(() => getValues(t), [t]);
  const active = sections[activeSection];

  const { data: statsData, isLoading: statsLoading } = useGetPublicStatsQuery();
  const stats = statsData?.data || {};

  const impact = [
    { label: t('Approved reports'), value: stats.approved, icon: FileCheck2 },
    { label: t('Resolved issues'), value: stats.resolved, icon: CheckCircle2 },
    { label: t('In progress'), value: stats.inProgress, icon: Activity },
    { label: t('Active categories'), value: stats.categories, icon: Sparkles },
  ];

  const pillars = [
    { icon: Target, value: t('Clear'), label: t('Issue visibility') },
    { icon: ShieldCheck, value: t('Safe'), label: t('Private by default') },
    { icon: Eye, value: t('Open'), label: t('Trackable progress') },
  ];

  const onTabKeyDown = (event, index) => {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % sections.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + sections.length) % sections.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sections.length - 1;
    else return;
    event.preventDefault();
    setActiveSection(next);
    document.getElementById(`policy-tab-${next}`)?.focus();
  };

  return (
    <div className="relative isolate overflow-hidden">
      {/* --------------------------------- Hero ---------------------------------- */}
      <section className="relative isolate overflow-hidden border-b border-border/60">
        <div className="grid-pattern pointer-events-none absolute inset-0 -z-20 opacity-50" />
        <div className="gradient-mesh pointer-events-none absolute inset-0 -z-20 opacity-40" />
        <div className="pointer-events-none absolute -left-40 -top-24 -z-10 h-[28rem] w-[28rem] animate-float rounded-full bg-primary/15 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-40 -right-32 -z-10 h-[28rem] w-[28rem] animate-float-slow rounded-full bg-gold/15 blur-[110px]" />

        <div className="container-page grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
          <div>
            <Reveal variant="down">
              <div className="glass mb-7 inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                <Leaf className="h-3.5 w-3.5" /> {t('About the platform')}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-5xl lg:text-[3.4rem]">
                {t('Building a more accountable Tangail,')}{' '}
                <span className="text-gradient">{t('together')}</span>
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                {t('Tangail Watch is an independent, community-powered civic platform where citizens can report local problems, follow their progress, and keep neighbours informed.')}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild className="rounded-full">
                  <Link to="/report-issue">{t('Report an issue')}<ArrowUpRight /></Link>
                </Button>
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/reports">{t('Browse reports')}</Link>
                </Button>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />{t('Moderated submissions')}</span>
                <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-primary" />{t('Community powered')}</span>
                <span className="inline-flex items-center gap-2"><Lock className="h-4 w-4 text-primary" />{t('Private by default')}</span>
              </div>
            </Reveal>
          </div>

          {/* Layered editorial collage */}
          <Reveal variant="scale" delay={0.2} duration={0.85} className="relative mx-4 lg:mx-0">
            <div className="pointer-events-none absolute -inset-5 -z-10 rounded-[2.75rem] border border-dashed border-primary/25 animate-spin-slow" />
            <div className="pointer-events-none absolute -inset-10 -z-20 rounded-full bg-primary/10 blur-3xl" />

            <div className="relative h-[360px] overflow-hidden rounded-[2rem] border border-border/60 shadow-[0_30px_70px_-35px_rgba(6,78,59,0.55)] sm:h-[440px]">
              <img src="/images/tangail-fields.jpg" alt={t('Lush rice fields in Tangail')} className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/65 via-deep/5 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-white">
                <div>
                  <p className="text-lg font-bold">{t('Our home, our responsibility')}</p>
                  <p className="mt-0.5 text-xs text-white/70">{t('Tangail · Bangladesh')}</p>
                </div>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/30 bg-white/15 backdrop-blur">
                  <MapPin className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="image-zoom absolute -bottom-6 -left-4 hidden h-40 w-44 overflow-hidden rounded-2xl border-4 border-background shadow-xl sm:block lg:-left-8 lg:w-52">
              <img src="/images/tangail-misty.jpg" alt={t('Misty morning over the countryside')} className="h-full w-full object-cover" />
            </div>

            <div className="glass absolute -right-2 -top-5 w-48 rounded-2xl p-4 shadow-xl sm:-right-6 sm:w-56">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Users className="h-4 w-4" /></span>
              <p className="mt-3 text-lg font-extrabold leading-tight tracking-tight">{t('By the people')}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{t('For every neighbourhood in Tangail.')}</p>
            </div>

            <div className="gradient-mesh-dark absolute -bottom-4 -right-2 w-48 overflow-hidden rounded-2xl bg-deep p-4 text-white shadow-xl sm:-right-6 sm:w-56">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> {t('Community powered')}
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight">12</p>
              <p className="mt-0.5 text-[11px] text-white/60">{t('12 upazilas · one community')}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------- Impact ---------------------------------- */}
      <section className="relative overflow-hidden bg-deep py-16 text-white lg:py-20">
        <div className="gradient-mesh-dark pointer-events-none absolute inset-0 opacity-90" />
        <div className="noise-layer" />
        <div className="container-page relative">
          <Reveal>
            <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-300">
              <span className="h-px w-7 bg-emerald-300/60" /> {t('Impact in numbers')}
            </p>
            <h2 className="max-w-2xl text-balance text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl">
              {t('A picture built by the community')}
            </h2>
            <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-white/65">
              {t('A shared picture of local issues helps neighbours, moderators and authorities understand what needs attention — and what is already improving.')}
            </p>
          </Reveal>

          <Stagger className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5" stagger={0.1}>
            {impact.map((item) => (
              <StaggerItem key={item.label}>
                <div className="glass-dark rounded-2xl p-5 transition-transform duration-500 hover:-translate-y-1">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-emerald-300">{renderIcon(item.icon, 'h-5 w-5')}</span>
                  <p className="mt-5 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">
                    {statsLoading ? '—' : <CountUp value={item.value ?? 0} />}
                  </p>
                  <p className="mt-1 text-xs font-medium text-white/60">{item.label}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          <p className="mt-7 text-center text-[11px] text-white/45">
            {t('Figures come from reports approved by moderators. Sample data is clearly labelled and not real incidents.')}
          </p>
        </div>
      </section>

      {/* -------------------------------- Values --------------------------------- */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading
          eyebrow={t('What we stand for')}
          title={<>{t('Built on')}{' '}<span className="text-gradient">{t('trust')}</span></>}
          description={t('Three promises shape every decision we make.')}
          align="center"
        />
        <Stagger className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-3" stagger={0.12}>
          {values.map((value, index) => (
            <StaggerItem key={value.title}>
              <div className="premium-card group relative h-full overflow-hidden rounded-[1.5rem] p-6">
                <div className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${value.tone} blur-2xl transition-transform duration-700 group-hover:scale-150`} />
                <span className="relative text-[11px] font-extrabold tracking-[0.2em] text-primary/60">0{index + 1}</span>
                <div className="relative mt-5 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary ring-1 ring-primary/10 transition-transform duration-500 group-hover:scale-110">
                  {renderIcon(value.icon, 'h-5 w-5')}
                </div>
                <h3 className="relative mt-5 text-lg font-bold">{value.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{value.description}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* -------------------------------- Story ---------------------------------- */}
      <section className="relative overflow-hidden border-y border-border/60 bg-muted/35 py-16 lg:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal variant="left">
            <div className="image-zoom relative h-[300px] overflow-hidden rounded-[2rem] border border-border/60 shadow-xl sm:h-[400px]">
              <img src="/images/hero-nature-poster.jpg" alt={t("Aerial view of Tangail's green landscape")} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/75 via-deep/10 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="text-xl font-bold">{t('Our home, our responsibility')}</p>
                <p className="mt-1 text-xs text-white/70">{t('Tangail district · Bangladesh')}</p>
              </div>
              <div className="absolute right-5 top-5 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
                {t('Made with')} ♥ {t('for a better Tangail')}
              </div>
            </div>
          </Reveal>

          <div>
            <SectionHeading
              eyebrow={t('Why it matters')}
              title={<>{t('Small actions,')}{' '}<span className="text-gradient">{t('visible change')}</span></>}
              description={t('A shared picture of local issues helps neighbours, moderators and authorities understand what needs attention — and what is already improving.')}
            />
            <Stagger className="mt-8 grid gap-3 sm:grid-cols-3" stagger={0.1}>
              {pillars.map((item) => (
                <StaggerItem key={item.label}>
                  <div className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-4 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md">
                    <span className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">{renderIcon(item.icon, 'h-4 w-4')}</span>
                    <p className="mt-3 text-lg font-extrabold tracking-tight">{item.value}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{item.label}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* ------------------------------- Policies --------------------------------- */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading
          eyebrow={t('The details')}
          title={<>{t('Guidelines &')}{' '}<span className="text-gradient">{t('policies')}</span></>}
          description={t('Everything you need to know about reporting responsibly on Tangail Watch.')}
          align="center"
        />

        <Reveal className="mx-auto mt-10 max-w-5xl">
          <div className="glass flex items-start gap-3 rounded-2xl border-amber-300/50 p-5 text-amber-900 dark:text-amber-200 sm:p-6">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100 dark:bg-amber-900/40"><AlertTriangle className="h-5 w-5" /></div>
            <div>
              <p className="font-bold">{t('Not an official government website')}</p>
              <p className="mt-1 text-sm leading-relaxed text-amber-900/75 dark:text-amber-200/75">
                {t('Tangail Watch is independent and has no government affiliation. It is not an emergency service.')}
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-6 max-w-5xl">
          <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
            {/* Section navigation */}
            <div
              role="tablist"
              aria-label={t('Guidelines & policies')}
              className="scrollbar-slim flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {sections.map((section, index) => {
                const isActive = index === activeSection;
                return (
                  <button
                    key={section.id}
                    id={`policy-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`policy-panel-${section.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveSection(index)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                    className={cn(
                      'flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-bold transition-all duration-300 lg:w-full',
                      isActive
                        ? 'border-primary/40 bg-primary/10 text-primary shadow-sm'
                        : 'border-border/60 bg-card/70 text-muted-foreground hover:border-primary/25 hover:text-primary',
                    )}
                  >
                    <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors', isActive ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                      {renderIcon(section.icon, 'h-3.5 w-3.5')}
                    </span>
                    <span className="whitespace-nowrap">{section.title}</span>
                    <ChevronRight className={cn('ml-auto hidden h-3.5 w-3.5 transition-transform lg:block', isActive && 'translate-x-0.5')} />
                  </button>
                );
              })}
            </div>

            {/* Section content */}
            <div
              key={active.id}
              id={`policy-panel-${active.id}`}
              role="tabpanel"
              aria-labelledby={`policy-tab-${activeSection}`}
              className="premium-card relative overflow-hidden rounded-[1.5rem] p-5 hover:!translate-y-0 sm:p-7"
            >
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
              <div className="relative flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">{renderIcon(active.icon, 'h-5 w-5')}</span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">{t('Policy')}</p>
                  <h3 className="text-xl font-bold tracking-tight">{active.title}</h3>
                </div>
              </div>

              <div className="relative mt-6 space-y-2.5">
                {active.content.map((line) => (
                  <div key={line} className="flex gap-3 rounded-xl border border-border/60 bg-card/60 p-3.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Check className="h-3 w-3" /></span>
                    <p className="text-sm leading-relaxed text-muted-foreground">{line}</p>
                  </div>
                ))}
              </div>

              <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
                <button
                  type="button"
                  disabled={activeSection === 0}
                  onClick={() => setActiveSection((index) => index - 1)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground transition hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" /> {t('Previous')}
                </button>
                <span className="text-xs font-semibold tabular-nums text-muted-foreground">{activeSection + 1} / {sections.length}</span>
                <button
                  type="button"
                  disabled={activeSection === sections.length - 1}
                  onClick={() => setActiveSection((index) => index + 1)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground transition hover:text-primary disabled:pointer-events-none disabled:opacity-40"
                >
                  {t('Next')} <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* --------------------------------- CTA ------------------------------------ */}
      <section className="container-page pb-16 lg:pb-24">
        <Reveal variant="scale">
          <div className="gradient-mesh-dark relative isolate overflow-hidden rounded-[2rem] bg-deep px-6 py-12 text-center text-white sm:px-12 lg:py-16">
            <div className="noise-layer -z-10" />
            <div className="pointer-events-none absolute -left-20 -top-20 -z-10 h-64 w-64 animate-pulse-glow rounded-full bg-emerald-400/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 -z-10 h-64 w-64 animate-float rounded-full bg-amber-300/20 blur-3xl" />
            <p className="mb-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-300">
              <span className="h-px w-6 bg-emerald-300/60" /> {t('Community powered')}
            </p>
            <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {t('Ready to make a difference?')}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-relaxed text-white/65 sm:text-base">
              {t('Small steps today shape the Tangail of tomorrow. Start with one report.')}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild className="rounded-full">
                <Link to="/report-issue">{t('Report an issue')}<ArrowUpRight /></Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                <Link to="/map">{t('Open interactive map')}</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
