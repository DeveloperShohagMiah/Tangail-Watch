import * as React from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Menu, LogOut, LayoutDashboard, ShieldCheck, UserRound, ChevronDown, Home, FileText, Map, Info, Plus } from 'lucide-react';
import { toast } from '@/lib/toast.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet.jsx';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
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

// Text slides up and a copy slides in from below on hover or keyboard focus.
// The copy is aria-hidden so screen readers read the label once.
function FlipLabel({ label }) {
  const ease = 'transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none';
  return (
    <span className="relative block h-6 overflow-hidden leading-6">
      <span className={`block ${ease} group-hover/nav:-translate-y-full group-focus-visible/nav:-translate-y-full motion-reduce:group-hover/nav:translate-y-0`}>{label}</span>
      <span
        aria-hidden="true"
        className={`absolute inset-0 block translate-y-full ${ease} group-hover/nav:translate-y-0 group-focus-visible/nav:translate-y-0 motion-reduce:group-hover/nav:translate-y-full`}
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
  const id = compact ? 'language-pill-mobile' : 'language-pill-desktop';

  return (
    <div
      role="group"
      aria-label="Language / ভাষা"
      className={cn('relative inline-flex h-9 items-center rounded-full border border-border/60 bg-muted/50 p-0.5', compact && 'w-full')}
    >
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
              'relative isolate flex h-full items-center justify-center rounded-full px-3.5 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              compact ? 'flex-1' : 'min-w-11',
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId={id}
                className="absolute inset-0 -z-10 rounded-full bg-card shadow-sm ring-1 ring-border/70"
                transition={{ type: 'spring', stiffness: 440, damping: 36 }}
              />
            )}
            {option.short}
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
  const [scrolled, setScrolled] = React.useState(false);
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [logout] = useLogoutMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const isStaff = ['admin', 'moderator'].includes(user?.role);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success(t("Signed out"));
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    cn(
      'group/nav relative inline-flex items-center px-3.5 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md',
      isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
    );

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300',
        scrolled
          ? 'border-border/60 bg-background/80 shadow-[0_8px_30px_-20px_rgba(0,0,0,0.25)]'
          : 'border-transparent bg-background/60',
      )}
    >
      <div className={cn('container-page flex items-center justify-between gap-6 transition-[height] duration-300', scrolled ? 'h-16' : 'h-[4.5rem]')}>
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label={t("Main navigation")}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
              {({ isActive }) => (
                <>
                  <FlipLabel label={link.label} />
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-3.5 -bottom-[13px] h-0.5 rounded-full bg-primary"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageToggle />
          {isAuthenticated ? (
            <>
              <Button asChild size="sm" className="hidden h-9 rounded-full px-5 lg:inline-flex">
                <Link to="/report-issue"><Plus className="h-4 w-4" />{t("Report an issue")}</Link>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="group inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/70 p-1 pr-2.5 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar className="h-7 w-7">
                      {user?.profileImage && <AvatarImage src={user.profileImage} alt="" />}
                      <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-36 truncate text-sm font-medium xl:inline" title={user?.name}>{user?.name}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 rounded-xl p-1.5 shadow-xl">
                  <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{user?.email}</DropdownMenuLabel>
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
              <Button asChild variant="ghost" size="sm" className="rounded-full px-4"><Link to="/login">{t("Sign in")}</Link></Button>
              <Button asChild size="sm" className="rounded-full px-5"><Link to="/report-issue"><Plus className="h-4 w-4" />{t("Report an issue")}</Link></Button>
            </>
          )}
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="rounded-full border-border/60 bg-card/70 md:hidden" aria-label={t("Open menu")}>
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] border-l border-border/60 p-0">
            <SheetTitle className="sr-only">{t("Navigation menu")}</SheetTitle>
            <div className="flex h-full flex-col p-6">
              <Logo />
              <nav className="mt-10 flex flex-col" aria-label={t("Mobile navigation")}>
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 border-b border-border/50 py-4 font-serif text-2xl transition-colors',
                        isActive ? 'text-primary' : 'text-foreground/80 hover:text-foreground',
                      )
                    }
                  >
                    <link.icon className="h-5 w-5 shrink-0 opacity-60" />
                    {link.label}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-auto space-y-2 pt-6">
                <div className="mb-4"><LanguageToggle compact /></div>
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
      {location.pathname.startsWith('/admin') && <div className="h-0.5 bg-primary" />}
    </header>
  );
}