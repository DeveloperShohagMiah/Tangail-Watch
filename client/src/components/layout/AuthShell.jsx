import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles, ArrowUpRight, MapPin, Users, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';

export function AuthShell({ eyebrow, children }) {
  const { t } = useLanguage();

  const trust = [
    { icon: ShieldCheck, label: t('Moderated') },
    { icon: Users, label: t('Community owned') },
    { icon: Eye, label: t('Transparent') },
  ];

  return (
    <div className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-background lg:flex-row">
      {/* Ambient background */}
      <div className="gradient-mesh pointer-events-none absolute inset-0 -z-20 opacity-60" />
      <div className="pointer-events-none absolute -left-32 top-10 -z-10 h-96 w-96 animate-float rounded-full bg-primary/15 blur-[100px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 -z-10 h-80 w-80 animate-float-slow rounded-full bg-gold/15 blur-[100px]" />
      <div className="grid-pattern pointer-events-none absolute inset-0 -z-10 opacity-40" />

      {/* Mobile scenic banner */}
      <div className="image-zoom relative h-36 w-full shrink-0 overflow-hidden lg:hidden">
        <img src="/images/tangail-fields.jpg" alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-transparent" />
        <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 text-[11px] font-bold text-primary">
          <MapPin className="h-3.5 w-3.5" /> Tangail, Bangladesh
        </div>
      </div>

      {/* Form side */}
      <div className="flex w-full flex-col px-5 py-6 sm:px-10 lg:w-[52%] lg:px-14 lg:py-8 xl:px-20">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="glass hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-primary sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" /> {t('Secure access')}
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center py-8 lg:py-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md"
          >
            <div className="mb-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">
              <Sparkles className="h-3.5 w-3.5" /> {eyebrow}
            </div>
            {children}
          </motion.div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2 border-t border-border/60 pt-5 lg:justify-start">
          {trust.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
              <item.icon className="h-3 w-3 text-primary" /> {item.label}
            </span>
          ))}
        </div>
        <p className="mt-4 text-center text-[11px] text-muted-foreground lg:text-left">
          © {new Date().getFullYear()} Tangail Watch · {t('Built for the community.')}
        </p>
      </div>

      {/* Visual side */}
      <div className="relative hidden flex-1 overflow-hidden lg:block">
        <img src="/images/tangail-countryside.jpg" alt={t('Green countryside in Bangladesh')} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-deep/90 via-deep/45 to-deep/85" />
        <div className="noise-layer opacity-10" />
        <div className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 animate-pulse-glow rounded-full bg-emerald-400/25 blur-3xl" />

        {/* Floating photo tile */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="absolute right-8 top-20 hidden h-40 w-40 overflow-hidden rounded-2xl border border-white/20 shadow-2xl xl:block"
        >
          <img src="/images/tangail-fields.jpg" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-deep/60 to-transparent" />
          <p className="absolute bottom-3 left-3 text-[10px] font-bold uppercase tracking-wider text-white">{t('Our home')}</p>
        </motion.div>

        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <div className="flex justify-end">
            <div className="glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white/85">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" /> {t('Community online')}
            </div>
          </div>

          <div className="max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="glass-dark mb-6 rounded-3xl p-7"
            >
              <p className="text-balance text-2xl font-bold leading-snug text-white xl:text-3xl">
                {t('“A cleaner, safer Tangail starts with one person noticing — and one report.”')}
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">{t('Our community')}</p>
            </motion.div>
            <p className="text-sm leading-relaxed text-white/70">{t('Report local issues, follow their progress, and keep your neighbours informed — all in one place.')}</p>
            <Link to="/about" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-emerald-200">
              {t('Learn about Tangail Watch')} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
