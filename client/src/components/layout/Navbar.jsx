import * as React from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Menu,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  UserRound,
  ChevronDown,
  Home,
  FileText,
  Map,
  Info,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet.jsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.jsx';
import { Logo } from './Logo.jsx';
import { useLogoutMutation } from '@/features/auth/authApi.js';
import { selectCurrentUser, selectIsAuthenticated } from '@/features/auth/authSlice.js';
import { getInitials, cn } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

import { t } from '@/utils/localization.js';
const getLinks = () => [
  { to: '/', label: t("Home"), icon: Home, end: true },
  { to: '/reports', label: t("Reports"), icon: FileText },
  { to: '/map', label: t("Map"), icon: Map },
  { to: '/about', label: t("About"), icon: Info },
];

function FlipLabel({ label }) {
  return (
    <span className="relative block h-5 overflow-hidden leading-5">
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/nav:-translate-y-full">{label}</span>
      <span
        aria-hidden="true"
        className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/nav:translate-y-0"
      >
        {label}
      </span>
    </span>
  );
}

const languageOptions = [
  { value: 'bn', short: 'বাং', label: 'বাংলা' },
  { value: 'en', short: 'EN', label: 'English' },
];

function LanguageToggle({ compact = false }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language / ভাষা"
      className={cn(
        'glass relative inline-flex h-9 items-center gap-1 rounded-full border border-border/60 bg-gradient-to-b from-card/90 to-muted/70 p-1 shadow-[inset_0_1px_3px_rgba(15,23,42,0.07)] ring-1 ring-primary/5',
        compact && 'w-full',
      )}
    >
      <span className="pointer-events-none absolute inset-1 rounded-full bg-gradient-to-r from-primary/[0.06] via-transparent to-gold/[0.06]" aria-hidden="true" />
      {languageOptions.map((option) => {
        const active = language === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLanguage(option.value)}
            aria-pressed={active}
            aria-label={option.label}
            title={option.label}
            className={cn(
              'group isolate relative flex h-full items-center justify-center rounded-full px-3.5 text-center text-[11px] font-extrabold uppercase tracking-[0.12em] transition-all duration-300 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
              compact ? 'flex-1' : 'min-w-12',
              active ? 'text-white drop-shadow-sm' : 'text-muted-foreground hover:bg-primary/5 hover:text-primary',
            )}
          >
            {active && (
              <motion.span
                layoutId={compact ? 'language-pill-mobile' : 'language-pill-desktop'}
                className="absolute inset-0 -z-10 overflow-hidden rounded-full bg-gradient-to-br from-primary via-emerald-600 to-teal-600 shadow-[0_6px_16px_-6px_rgba(5,110,75,0.85)] ring-1 ring-white/25"
                transition={{ type: 'spring', stiffness: 440, damping: 34 }}
              >
                <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 via-white/5 to-transparent" />
                <span className="absolute -left-1/3 top-0 h-full w-1/3 -skew-x-12 bg-white/15 blur-sm" />
              </motion.span>
            )}
            <span className="relative z-10">{option.short}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Navbar() {
  const links = getLinks();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [logout] = useLogoutMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const isStaff = ['admin', 'moderator'].includes(user?.role);

  const handleLogout = async () => {
    await logout();
    toast.success(t("Signed out"));
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    cn('group/nav relative rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300', isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground');

  return (
    <header className="glass sticky top-0 z-50 w-full border-b border-border/60 bg-card/95 shadow-[0_8px_30px_-24px_rgba(6,78,59,0.5)] backdrop-blur-xl supports-[backdrop-filter]:bg-card/90">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label={t("Main navigation")}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-full bg-primary/10 ring-1 ring-primary/15"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10"><FlipLabel label={link.label} /></span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LanguageToggle />
          {isAuthenticated ? (
            <>
              <span className="mx-0.5 hidden h-6 w-px bg-border/70 lg:block" aria-hidden="true" />

              <Button asChild size="sm" className="hidden h-9 rounded-full px-4 lg:inline-flex">
                <Link to="/report-issue"><Plus className="h-4 w-4" />{t("Report an issue")}</Link>
              </Button>

              <span className="mx-1 hidden h-6 w-px bg-border/70 xl:block" aria-hidden="true" />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="group inline-flex items-center gap-2.5 rounded-full p-1 pr-2 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span className="relative">
                      <Avatar className="h-8 w-8 ring-2 ring-primary/20 ring-offset-2 ring-offset-card">
                        {user?.profileImage && <AvatarImage src={user.profileImage} alt="" />}
                        <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
                      </Avatar>
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-card" aria-hidden="true" />
                    </span>
                    <span className="hidden max-w-40 truncate text-left text-sm font-bold xl:inline" title={user?.name}>{user?.name}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5 shadow-xl">
                  <DropdownMenuLabel className="truncate">{user?.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')} className="rounded-lg"><LayoutDashboard className="h-4 w-4" />{t("My dashboard")}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard/profile')} className="rounded-lg"><UserRound className="h-4 w-4" />{t("Profile")}</DropdownMenuItem>
                  {isStaff && <DropdownMenuItem onClick={() => navigate('/admin')} className="rounded-lg"><ShieldCheck className="h-4 w-4" />{t("Admin panel")}</DropdownMenuItem>}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="rounded-lg text-destructive"><LogOut className="h-4 w-4" />{t("Sign out")}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="rounded-full"><Link to="/login">{t("Login")}</Link></Button>
              <Button asChild variant="outline" size="sm" className="rounded-full"><Link to="/register">{t("Register")}</Link></Button>
              <Button asChild size="sm" className="rounded-full"><Link to="/report-issue"><Plus className="h-4 w-4" />{t("Report an issue")}</Link></Button>
            </>
          )}
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full md:hidden" aria-label={t("Open menu")}>
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] border-l border-border/60 p-0">
            <SheetTitle className="sr-only">{t("Navigation menu")}</SheetTitle>
            <div className="relative flex h-full flex-col overflow-hidden p-6">
              <div className="gradient-mesh pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-60 blur-2xl" />
              <div className="relative"><Logo /></div>
              <nav className="relative mt-8 flex flex-col gap-1.5" aria-label={t("Mobile navigation")}>
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'group/nav flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all',
                        isActive ? 'bg-primary/10 text-primary shadow-sm' : 'text-muted-foreground hover:bg-muted',
                      )
                    }
                  >
                    {({ isActive }) => (<><link.icon className={cn('h-4.5 w-4.5 shrink-0', isActive && 'text-primary')} /> <FlipLabel label={link.label} /></>)}
                  </NavLink>
                ))}
              </nav>
              <div className="relative mt-auto space-y-2 border-t pt-6">
                <div className="mb-4">
                  <LanguageToggle compact />
                </div>
                {isAuthenticated ? (
                  <>
                    <Button asChild className="w-full rounded-full" onClick={() => setMobileOpen(false)}><Link to="/dashboard">{t("Dashboard")}</Link></Button>
                    {isStaff && <Button asChild variant="outline" className="w-full rounded-full" onClick={() => setMobileOpen(false)}><Link to="/admin">{t("Admin panel")}</Link></Button>}
                    <Button variant="ghost" className="w-full rounded-full" onClick={handleLogout}><LogOut className="h-4 w-4" />{t("Sign out")}</Button>
                  </>
                ) : (
                  <>
                    <Button asChild className="w-full rounded-full" onClick={() => setMobileOpen(false)}><Link to="/report-issue"><Plus className="h-4 w-4" />{t("Report an issue")}</Link></Button>
                    <Button asChild variant="outline" className="w-full rounded-full" onClick={() => setMobileOpen(false)}><Link to="/login">{t("Login")}</Link></Button>
                    <Button asChild variant="ghost" className="w-full rounded-full" onClick={() => setMobileOpen(false)}><Link to="/register">{t("Create account")}</Link></Button>
                  </>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
      {location.pathname.startsWith('/admin') && <div className="h-0.5 bg-gradient-to-r from-primary via-emerald-400 to-gold" />}
    </header>
  );
}
