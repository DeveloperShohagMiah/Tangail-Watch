import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion.jsx';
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

function PillLink({ to, children }) {
  return (
    <Button asChild size="lg" className="group h-14 rounded-full bg-white py-0 pl-7 pr-2 text-[15px] font-semibold text-deep hover:bg-white/90">
      <Link to={to}>
        {children}
        <span className="ml-3 grid h-10 w-10 place-items-center rounded-full bg-deep text-white transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none"><ArrowRight className="h-4 w-4" /></span>
      </Link>
    </Button>
  );
}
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
  const maxImpact = Math.max(1, ...impact.map((item) => item.value || 0));

  const pillars = [
    { icon: Target, value: t('Clear'), label: t('Issue visibility'), detail: t('Everyone can see what needs attention.') },
    { icon: ShieldCheck, value: t('Safe'), label: t('Private by default'), detail: t('Sensitive concerns never expose personal details.') },
    { icon: Eye, value: t('Open'), label: t('Trackable progress'), detail: t('Every status change stays on the record.') },
  ];

  const faqs = [
    { q: t('Who runs Tangail Watch?'), a: t('An independent community initiative, not affiliated with any government authority.') },
    {
      q: t('Is my report public?'),
      a: t('Approved reports are visible to the community. Sensitive reports stay restricted and their exact location is masked.'),
    },
    { q: t('How can I follow my report?'), a: t('Status changes appear on the report and in your notifications.') },
    { q: t('Is this an emergency service?'), a: t('No. Tangail Watch is not monitored for emergencies. Contact local authorities directly.') },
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

  const goToContact = () => {
    setActiveSection(sections.length - 1);
    document.getElementById('policies')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative isolate overflow-hidden">
      {/* --------------------------------- Hero ---------------------------------- */}
      <section className="relative isolate overflow-hidden bg-deep text-white">
        <img src="/images/tangail-fields.jpg" alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep/95 via-deep/75 to-deep/40" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-deep to-transparent" />

        <div className="container-page grid gap-14 py-24 lg:grid-cols-12 lg:items-center lg:py-32">
          <div className="lg:col-span-7">
            <h1 className="text-5xl font-medium leading-[1] tracking-[-0.045em] sm:text-6xl lg:text-[4.75rem]">
              <span className="block">{t('Building a more accountable Tangail,')}</span>
              <span className="block text-white/45">{t('together')}</span>
            </h1>
            <p className="mt-8 max-w-xl text-pretty text-base leading-relaxed text-white/70 sm:text-lg">
              {t('Tangail Watch is an independent, community-powered civic platform where citizens can report local problems, follow their progress, and keep neighbours informed.')}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <PillLink to="/report-issue">{t('Report an issue')}</PillLink>
              <Button asChild variant="ghost" size="lg" className="h-14 rounded-full px-6 text-[15px] text-white hover:bg-white/10 hover:text-white">
                <Link to="/reports">{t('Browse reports')}</Link>
              </Button>
            </div>
            <ul className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/60">
              <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden />{t('Moderated submissions')}</li>
              <li className="flex items-center gap-2"><Users className="h-4 w-4 text-emerald-300" aria-hidden />{t('Community powered')}</li>
              <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-emerald-300" aria-hidden />{t('Private by default')}</li>
            </ul>
          </div>

          <div className="glass-dark overflow-hidden rounded-3xl border border-white/10 lg:col-span-5">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
              <span className="text-sm font-medium text-white/85">{t('At a glance')}</span>
              <span className="inline-flex items-center gap-2 text-xs text-white/60">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300 motion-reduce:animate-none" aria-hidden /> {t('Live updates')}
              </span>
            </div>
            <dl className="grid grid-cols-2">
              {impact.map((item) => (
                <div key={item.label} className="border-white/10 p-6 even:border-l [&:nth-child(n+3)]:border-t">
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-white/60">
                    {renderIcon(item.icon, 'h-3.5 w-3.5 shrink-0 text-emerald-300')}<span className="truncate">{item.label}</span>
                  </dt>
                  <dd className="mt-3 text-4xl font-light tabular-nums tracking-tight sm:text-5xl">{statsLoading ? '—' : <CountUp value={item.value ?? 0} />}</dd>
                </div>
              ))}
            </dl>
            <p className="flex items-center gap-2 border-t border-white/10 px-6 py-4 text-xs text-white/60">
              <MapPin className="h-3.5 w-3.5 text-emerald-300" aria-hidden /> {t('Tangail · Bangladesh')}
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------ Manifesto -------------------------------- */}
      <section className="container-page py-16 lg:py-24">
        <Reveal className="mx-auto max-w-4xl text-center">
          <span className="block text-7xl font-black leading-none text-primary/15 sm:text-8xl">“</span>
          <h2 className="-mt-6 text-balance text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl lg:text-4xl">
            {t('A shared picture of local issues helps neighbours, moderators and authorities understand what needs attention — and what is already improving.')}
          </h2>
          <p className="mt-6 text-[11px] font-extrabold uppercase tracking-[0.22em] text-primary">{t('Our mission')}</p>
        </Reveal>
      </section>

      {/* -------------------------------- Impact --------------------------------- */}
      <section className="relative overflow-hidden bg-deep py-14 text-white lg:py-16">
        <div className="gradient-mesh-dark pointer-events-none absolute inset-0 opacity-90" />
        <div className="noise-layer" />
        <div className="container-page relative">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-emerald-300">{t('Impact in numbers')}</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{t('A picture built by the community')}</h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-white/55">
              {t('Figures come from reports approved by moderators. Sample data is clearly labelled and not real incidents.')}
            </p>
          </div>
          <Stagger className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4" stagger={0.08}>
            {impact.map((item) => (
              <StaggerItem key={item.label}>
                <div className="group relative h-full bg-deep/85 p-5 transition-colors hover:bg-white/[0.07] sm:p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-emerald-300 ring-1 ring-inset ring-white/10">{renderIcon(item.icon, 'h-5 w-5')}</span>
                  <p className="mt-4 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">{statsLoading ? '—' : <CountUp value={item.value ?? 0} />}</p>
                  <p className="mt-1 text-xs font-medium text-white/55">{item.label}</p>
                  <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400/40 to-emerald-300 transition-all duration-700"
                      style={{ width: `${Math.max(0, Math.min(100, ((item.value || 0) / maxImpact) * 100))}%` }}
                    />
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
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
        <Stagger className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-2" stagger={0.12}>
          {values.map((value, index) => (
            <StaggerItem key={value.title} className={index === 0 ? 'md:col-span-2' : ''}>
              <div className="premium-card group relative h-full overflow-hidden rounded-[1.5rem] p-6 sm:p-8">
                <div className={cn('pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br blur-2xl transition-transform duration-700 group-hover:scale-150', value.tone)} />
                <div className="relative flex items-start gap-5">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary ring-1 ring-primary/10 transition-transform duration-500 group-hover:scale-110 sm:h-16 sm:w-16">
                    {renderIcon(value.icon, 'h-6 w-6')}
                  </span>
                  <div>
                    <span className="text-[11px] font-extrabold tracking-[0.2em] text-primary/60">0{index + 1}</span>
                    <h3 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">{value.title}</h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{value.description}</p>
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ------------------------------- Pillars ---------------------------------- */}
      <section className="relative overflow-hidden border-y border-border/60 bg-muted/35 py-16 lg:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal variant="left">
            <div className="image-zoom relative h-[320px] overflow-hidden rounded-[2rem] border border-border/60 shadow-xl sm:h-[420px]">
              <img src="/images/hero-nature-poster.jpg" alt={t("Aerial view of Tangail's green landscape")} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/10 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="text-xl font-extrabold">{t('Our home, our responsibility')}</p>
                <p className="mt-1 text-xs text-white/70">{t('Tangail district · Bangladesh')}</p>
              </div>
            </div>
          </Reveal>

          <div>
            <SectionHeading
              eyebrow={t('Why it matters')}
              title={<>{t('Small actions,')}{' '}<span className="text-gradient">{t('visible change')}</span></>}
              description={t('A shared picture of local issues helps neighbours, moderators and authorities understand what needs attention — and what is already improving.')}
            />
            <div className="relative mt-8 space-y-3 pl-12">
              <span className="pointer-events-none absolute bottom-10 left-4 top-8 w-px bg-gradient-to-b from-primary/15 via-primary/40 to-primary/10" />
              {pillars.map((item, index) => (
                <Reveal key={item.label} delay={index * 0.08}>
                  <div className="group relative flex items-start gap-4 rounded-2xl border border-border/60 bg-card/80 p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
                    <span className="absolute -left-12 top-4 grid h-8 w-8 place-items-center rounded-full border-2 border-primary/40 bg-card text-primary ring-4 ring-primary/5">
                      {renderIcon(item.icon, 'h-3.5 w-3.5')}
                    </span>
                    <span className="text-[11px] font-extrabold text-primary/60">0{index + 1}</span>
                    <div>
                      <p className="text-base font-extrabold tracking-tight">{item.value} <span className="text-sm font-semibold text-muted-foreground">· {item.label}</span></p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- Policies --------------------------------- */}
      <section id="policies" className="container-page scroll-mt-24 py-24 lg:py-36">

        <SectionHeading
          eyebrow={t('')}
          title={<>{t('Guidelines &')} {t('policies')}</>}
          description={t('Everything you need to know about reporting responsibly on Tangail Watch.')}
        />

        <div role="note" className="mt-12 flex gap-4 rounded-2xl border border-amber-300/50 border-l-4 border-l-amber-500 bg-amber-50/60 p-5 text-amber-900 sm:p-6 dark:border-amber-500/20 dark:border-l-amber-500 dark:bg-amber-950/20 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden />
          <div>
            <p className="text-sm font-semibold">{t('Not an official government website')}</p>
            <p className="mt-1 text-sm leading-relaxed text-amber-900/80 dark:text-amber-200/80">{t('Tangail Watch is independent and has no government affiliation. It is not an emergency service.')}</p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
          <div role="tablist" aria-label={t('Guidelines & policies')} className="scrollbar-slim flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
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
                    'focus-ring flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors motion-reduce:transition-none lg:w-full',
                    isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                >
                  {renderIcon(section.icon, 'h-4 w-4 shrink-0')}
                  <span className="whitespace-nowrap">{section.title}</span>
                </button>
              );
            })}
          </div>

          <div
            key={active.id}
            id={`policy-panel-${active.id}`}
            role="tabpanel"
            aria-labelledby={`policy-tab-${activeSection}`}
            className="rounded-3xl border border-border/60 bg-card p-6 sm:p-9"
          >
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">{renderIcon(active.icon, 'h-5 w-5')}</span>
              <h3 className="text-2xl font-semibold tracking-tight">{active.title}</h3>
            </div>

            <ul className="mt-6 divide-y divide-border/60">
              {active.content.map((line) => (
                <li key={line} className="flex gap-4 py-4">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                  <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{line}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-5">
              <button
                type="button"
                disabled={activeSection === 0}
                onClick={() => setActiveSection((index) => index - 1)}
                className="focus-ring inline-flex items-center gap-1 rounded text-sm font-medium text-muted-foreground transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden /> {t('Previous')}
              </button>
              <span className="flex items-center gap-3">
                <span className="h-px w-16 overflow-hidden bg-border" aria-hidden>
                  <span className="block h-full bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${((activeSection + 1) / sections.length) * 100}%` }} />
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">{activeSection + 1} / {sections.length}</span>
              </span>
              <button
                type="button"
                disabled={activeSection === sections.length - 1}
                onClick={() => setActiveSection((index) => index + 1)}
                className="focus-ring inline-flex items-center gap-1 rounded text-sm font-medium text-muted-foreground transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
              >
                {t('Next')} <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </section>


      {/* --------------------------------- FAQ ------------------------------------ */}
      <section className="container-page py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow={t('Common questions')}
              title={<span className="text-gradient">{t('Good to know')}</span>}
              description={t('A few quick answers about how Tangail Watch works.')}
            />
            <div className=" mt-8 hidden rounded-2xl p-5 lg:block">
              <p className="text-sm font-extrabold">{t('Still have questions?')}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{t('Reach the team through the contact policy.')}</p>
              <Button variant="outline" className="mt-4 h-10 rounded-xl" onClick={goToContact}>
                <Mail className="h-4 w-4" /> {t('Contact')}
              </Button>
            </div>
          </div>
          <Reveal variant="right">
            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((faq, index) => (
                <AccordionItem key={faq.q} value={`faq-${index}`} className="premium-card overflow-hidden rounded-2xl border border-border/60 px-5">
                  <AccordionTrigger className="py-5 text-left text-sm font-extrabold hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------- CTA ------------------------------------ */}
      <section className="container-page pb-16 lg:pb-24">
        <Reveal variant="scale">
          <div className="gradient-mesh-dark relative isolate overflow-hidden rounded-[2rem] bg-deep px-6 py-14 text-center text-white sm:px-12 lg:py-20">
            <div className="noise-layer -z-10" />
            <div className="pointer-events-none absolute -left-20 -top-20 -z-10 h-64 w-64 animate-pulse-glow rounded-full bg-emerald-400/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 -z-10 h-64 w-64 animate-float rounded-full bg-amber-300/20 blur-3xl" />
            <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-emerald-300">
              <span className="h-px w-6 bg-emerald-300/60" /> {t('Community powered')}
            </span>
            <h2 className="mt-4 text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {t('Ready to make a difference?')}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-relaxed text-white/65 sm:text-base">
              {t('Small steps today shape the Tangail of tomorrow. Start with one report.')}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild className="h-12 rounded-full bg-white px-6 text-primary shadow-xl hover:bg-white/90">
                <Link to="/report-issue">{t('Report an issue')}<ArrowUpRight /></Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-full border-white/25 bg-white/10 px-6 text-white hover:bg-white/20 hover:text-white">
                <Link to="/map">{t('Open interactive map')}</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
