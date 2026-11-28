import { Link } from 'react-router-dom';
import { Heart, ArrowUpRight, Globe2, Mail, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { Logo } from './Logo.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Reveal } from '@/components/common/Reveal.jsx';

import { useLanguage } from '@/hooks/useLanguage.js';
import { t } from '@/utils/localization.js';
const getGroups = () => [
  {
    title: t("Platform"),
    links: [
      { to: '/reports', label: t("Browse reports") },
      { to: '/map', label: t("Interactive map") },
      { to: '/report-issue', label: t("Report an issue") },
      { to: '/about', label: t("About Tangail Watch") },
    ],
  },
  {
    title: t("Community"),
    links: [
      { to: '/about#guidelines', label: t("Community guidelines") },
      { to: '/about#safety', label: t("Safety & emergencies") },
      { to: '/about#disclaimer', label: t("Disclaimer") },
      { to: '/about#contact', label: t("Contact") },
    ],
  },
  {
    title: t("Legal"),
    links: [
      { to: '/about#privacy', label: t("Privacy policy") },
      { to: '/about#terms', label: t("Terms of use") },
    ],
  },
];

export function Footer() {
  const { t } = useLanguage();
  const groups = getGroups();
  return (
    <footer className="relative isolate mt-16 overflow-hidden bg-deep text-white sm:mt-20">
      <div className="gradient-mesh-dark animate-gradient pointer-events-none absolute inset-0 -z-20 opacity-80" />
      <div className="noise-layer -z-10 opacity-10" />
      <div className="pointer-events-none absolute -left-32 -top-40 -z-10 h-96 w-96 animate-pulse-glow rounded-full bg-emerald-400/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 -z-10 h-96 w-96 animate-float rounded-full bg-amber-300/15 blur-[110px]" />

      <div className="container-page py-14 lg:py-16">
        <Reveal>
          <div className="glass-dark mb-14 flex flex-col gap-6 rounded-[1.75rem] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div className="max-w-xl">
              <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-300"><Sparkles className="h-3.5 w-3.5" />{t("Together, we can do more")}</p>
              <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{t("Notice something that needs attention?")}</h2>
              <p className="mt-2 text-sm text-white/65">{t("A two-minute report can make a real difference for your neighbours.")}</p>
            </div>
            <Button asChild size="lg" className="shrink-0 rounded-full bg-white text-deep shadow-xl hover:bg-white/90">
              <Link to="/report-issue">{t("Report an issue")}<ArrowUpRight /></Link>
            </Button>
          </div>
        </Reveal>

        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="space-y-5">
            <Logo light />
            <p className="max-w-xs text-sm leading-relaxed text-white/60">{t("An independent, community-powered platform to report and track local issues in Tangail, Bangladesh.")}</p>
            <div className="flex flex-col gap-2 text-xs text-white/55">
              <span className="inline-flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-emerald-300" />{t("Tangail, Bangladesh")}</span>
              <span className="inline-flex items-center gap-2"><Globe2 className="h-3.5 w-3.5 text-emerald-300" />{t("Community-owned &amp; open")}</span>
              <span className="inline-flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-emerald-300" />{t("Safeguarded by moderation")}</span>
            </div>
          </div>

          {groups.map((group) => (
            <div key={group.title}>
              <h4 className="mb-5 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">{group.title}</h4>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="group inline-flex items-center gap-1.5 text-sm text-white/65 transition-colors hover:text-white"
                    >
                      <span className="h-px w-0 bg-emerald-300 transition-all duration-300 group-hover:w-3" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="my-10 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        <div className="flex flex-col items-center justify-between gap-4 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Tangail Watch. Built for the community.</p>
          <p className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />{t("Independent · Not an emergency service")}</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1.5 font-semibold text-white/70 transition-colors hover:text-white">{t("Back to top")}<span className="grid h-6 w-6 place-items-center rounded-full border border-white/20 transition-colors hover:border-emerald-300 hover:text-emerald-300">↑</span>
          </button>
        </div>
        <p className="mt-6 text-center text-[11px] text-white/35 sm:text-left">{t("Made with")}<Heart className="inline h-3 w-3 fill-rose-400 text-rose-400" />{t("for a better Tangail.")}</p>
      </div>
    </footer>
  );
}
