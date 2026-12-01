import { motion, useReducedMotion } from 'framer-motion';
import { ShieldCheck, ArrowUpRight, MapPin, Users, Eye, Layers3, FileCheck2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { CountUp } from '@/components/common/CountUp.jsx';
import { useGetPublicStatsQuery } from '@/features/dashboard/dashboardApi.js';
import { UPZILAS } from '@/lib/constants.js';
import { cn } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

export function AuthShell({ eyebrow, children, showVisual = true, showLogo = true }) {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const { data: statsData } = useGetPublicStatsQuery();
  const stats = statsData?.data || {};

  const proof = [
    { icon: FileCheck2, value: stats.approved ?? 0, label: t('Approved reports') },
    { icon: MapPin, value: UPZILAS.length, label: t('Upazilas') },
    { icon: Layers3, value: stats.categories ?? 0, label: t('Categories') },
  ];

  const trust = [
    { icon: ShieldCheck, label: t('Moderated') },
    { icon: Users, label: t('Community owned') },
    { icon: Eye, label: t('Transparent') },
  ];

  return (
    <div className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-background lg:flex-row">
      {/* Mobile scenic banner */}
      <div className="relative h-36 w-full shrink-0 overflow-hidden lg:hidden">
        <img src="/images/tangail-fields.jpg" alt="" aria-hidden className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <p className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80">
          <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden /> {t('Tangail, Bangladesh')}
        </p>
      </div>

      {/* Form side */}
      <div className={cn('flex w-full flex-col px-5 py-6 sm:px-10 lg:px-14 lg:py-8 xl:px-20', showVisual && 'lg:w-1/2 lg:flex-none')}>
        <div className={cn('flex items-center justify-between', !showLogo && 'justify-end')}>
          {showLogo && <Logo />}
          <span className="hidden items-center gap-2 text-xs font-medium text-muted-foreground sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden /> {t('Secure access')}
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center py-10 lg:py-12">
          {/* Pages animate their own card, so the shell adds no entrance of its own */}
          <div className="w-full max-w-xl">
            {eyebrow && <p className="mb-5 text-sm font-medium text-primary">{eyebrow}</p>}
            {children}
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 divide-x divide-border/60 border-t border-border/60 pt-6">
          {proof.map((item) => (
            <div key={item.label} className="px-4 first:pl-0">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <item.icon className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden /><span className="truncate">{item.label}</span>
              </dt>
              <dd className="mt-1.5 text-2xl font-light tabular-nums tracking-tight text-foreground sm:text-3xl"><CountUp value={item.value} /></dd>
            </div>
          ))}
        </dl>

        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground lg:justify-start">
          {trust.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <item.icon className="h-3.5 w-3.5 text-primary" aria-hidden /> {item.label}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center text-xs text-muted-foreground lg:text-left">
          © {new Date().getFullYear()} Tangail Watch · {t('Built for the community.')}
        </p>
      </div>

      {/* Visual side */}
      {showVisual && (
        <div className="relative hidden flex-1 overflow-hidden bg-deep lg:block">
          <img src="/images/tangail-countryside.jpg" alt={t('Green countryside in Bangladesh')} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/50 to-deep/25" />

          <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
            <p className="flex items-center justify-end gap-2 text-xs font-medium text-white/80">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300 motion-reduce:animate-none" aria-hidden /> {t('Community online')}
            </p>

            {/* The one animated element on this side */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl"
            >
              <p className="text-balance text-3xl font-medium leading-[1.15] tracking-[-0.03em] text-white xl:text-4xl">
                {t('“A cleaner, safer Tangail starts with one person noticing — and one report.”')}
              </p>
              <p className="mt-5 text-sm font-medium text-emerald-200">{t('Our community')}</p>
              <p className="mt-8 max-w-md text-sm leading-relaxed text-white/70">{t('Report local issues, follow their progress, and keep your neighbours informed — all in one place.')}</p>
              <Link to="/about" className="focus-ring mt-5 inline-flex items-center gap-2 rounded text-sm font-semibold text-white underline-offset-4 transition-colors hover:text-emerald-200 hover:underline">
                {t('Learn about Tangail Watch')} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}