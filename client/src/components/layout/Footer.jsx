import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, Globe2, Heart, MapPin, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo.jsx';
import { Button } from '@/components/ui/button.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { selectCurrentUser } from '@/features/auth/authSlice.js';
import { canAccess, STAFF_ROLES } from '@/lib/permissions.js';

const YEAR = new Date().getFullYear();

// Pure functions of `t`, so copy updates the moment the language changes.
const getGroups = (t) => [
  {
    id: 'footer-platform',
    title: t('Platform'),
    links: [
      { to: '/reports', label: t('Browse reports') },
      { to: '/map', label: t('Interactive map') },
      { to: '/report-issue', label: t('Report an issue') },
      { to: '/about', label: t('About Tangail Watch') },
    ],
  },
  {
    id: 'footer-community',
    title: t('Community'),
    links: [
      { to: '/about#guidelines', label: t('Community guidelines') },
      { to: '/about#safety', label: t('Safety & emergencies') },
      { to: '/about#disclaimer', label: t('Disclaimer') },
      { to: '/about#contact', label: t('Contact') },
    ],
  },
  {
    id: 'footer-legal',
    title: t('Legal'),
    links: [
      { to: '/about#privacy', label: t('Privacy policy') },
      { to: '/about#terms', label: t('Terms of use') },
    ],
  },
];

const getFacts = (t) => [
  { icon: MapPin, label: t('Tangail, Bangladesh') },
  { icon: Globe2, label: t('Community-owned & open') },
  { icon: ShieldCheck, label: t('Safeguarded by moderation') },
];

const linkClass = 'focus-ring rounded text-sm text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline';

export function Footer() {
  const { t, language } = useLanguage();
  const user = useSelector(selectCurrentUser);
  const isStaff = canAccess(STAFF_ROLES, user?.role);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const groups = useMemo(() => getGroups(t), [language]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const facts = useMemo(() => getFacts(t), [language]);

  return (
    <footer className="border-t border-white/10 bg-deep text-white">
      <div className="container-page py-12 sm:py-16 lg:py-24">
        {/* Call to action */}
        <div className="flex flex-col gap-8 border-b border-white/10 pb-12 sm:gap-10 lg:flex-row lg:items-end lg:justify-between lg:pb-20">
          <div className="max-w-2xl">
            <h2 className="text-balance text-4xl font-medium leading-[1.04] tracking-[-0.04em] sm:text-5xl lg:text-6xl">{t('Notice something that needs attention?')}</h2>
            <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-white/65 sm:text-lg">{t('A two-minute report can make a real difference for your neighbours.')}</p>
          </div>
          <Button asChild size="lg" className="group h-14 shrink-0 self-start rounded-full bg-white py-0 pl-7 pr-2 text-[15px] font-semibold text-deep hover:bg-white/90 lg:self-auto">
            <Link to="/report-issue">
              {t('Report an issue')}
              <span className="ml-3 grid h-10 w-10 place-items-center rounded-full bg-deep text-white transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none"><ArrowRight className="h-4 w-4" aria-hidden /></span>
            </Link>
          </Button>
        </div>

        {/* Brand + links */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 sm:gap-12 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:py-16">
          <div className="space-y-6 sm:col-span-2 lg:col-span-1">
            <Logo light />
            <p className="max-w-xs text-sm leading-relaxed text-white/65">
              {t('An independent, community-powered platform to report and track local issues in Tangail, Bangladesh.')}
            </p>
            <ul className="space-y-2.5 text-sm text-white/65">
              {facts.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden />{label}
                </li>
              ))}
            </ul>
          </div>

          {groups.map((group) => (
            <nav key={group.id} aria-labelledby={group.id}>
              <h2 id={group.id} className="mb-5 text-sm font-medium text-white/45">{group.title}</h2>
              <ul className="space-y-3.5">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={linkClass}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-6 border-t border-white/10 pt-7 text-sm text-white/55 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-8 sm:gap-y-4">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2">
            <p>© {YEAR} Tangail Watch. {t('Built for the community.')}</p>
            {isStaff && (
              <Link
                to="/admin"
                className="focus-ring group inline-flex w-fit items-center gap-2 rounded font-medium text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden />
                {t('Admin console')}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
              </Link>
            )}
          </div>
          <p className="flex items-start gap-2 leading-relaxed sm:items-center">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300 sm:mt-0" aria-hidden />
            {t('Independent · Not an emergency service')}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="focus-ring inline-flex items-center gap-3 self-start rounded font-medium text-white/80 transition-colors hover:text-white sm:gap-2.5 sm:self-auto"
          >
            {t('Back to top')}
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 sm:h-8 sm:w-8"><ArrowUp className="h-3.5 w-3.5" aria-hidden /></span>
          </button>
        </div>

        <div className="mt-7 flex flex-col gap-2 text-xs text-white/40 sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5">
            {t('Made with')}<Heart className="h-3 w-3 fill-rose-400 text-rose-400" aria-hidden />{t('for a better Tangail.')}
          </p>
          <p className="flex items-center gap-1.5">
            {t('Made By')}<Heart className="h-3 w-3 fill-rose-400 text-rose-400" aria-hidden />
            <a href="https://developershohagmiah.vercel.app" target="_blank" rel="noopener noreferrer" className="focus-ring rounded text-white/60 underline-offset-4 transition-colors hover:text-white hover:underline">{t('Shohag Miah')}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}