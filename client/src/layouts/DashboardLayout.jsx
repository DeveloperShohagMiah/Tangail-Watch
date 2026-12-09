import { Link, NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  LayoutDashboard,
  FileText,
  Bell,
  UserRound,
  Settings,
  ShieldCheck,
  Users,
  Tags,
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Home,
  Plus,
  LogOut,
} from 'lucide-react';
import { toast } from '@/lib/toast.jsx';
import { AnimatePresence } from 'framer-motion';
import {
  SidebarProvider,
  Sidebar,
  SidebarDesktop,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
  useSidebar,
} from '@/components/ui/sidebar.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.jsx';
import { Logo } from '@/components/layout/Logo.jsx';
import AccountMenu from '@/components/layout/AccountMenu.jsx';
import { PageTransition } from '@/components/common/PageTransition.jsx';
import { selectCurrentUser } from '@/features/auth/authSlice.js';
import { CITIZEN_ROLES, STAFF_ROLES, ADMIN_ROLES, canAccess } from '@/lib/permissions.js';
import { useLogoutMutation } from '@/features/auth/authApi.js';
import { useGetNotificationsQuery } from '@/features/notifications/notificationsApi.js';
import { useGetAdminNotificationsQuery } from '@/features/admin/adminApi.js';
import NotificationBell from '@/components/notifications/NotificationBell.jsx';
import { cn, getInitials } from '@/lib/utils.js';

import { t } from '@/utils/localization.js';
import { useLanguage } from '@/hooks/useLanguage.js';
const getCitizenNav = () => [
  { to: '/dashboard', label: t("Overview"), icon: LayoutDashboard, end: true, roles: CITIZEN_ROLES },
  { to: '/dashboard/my-reports', label: t("My reports"), icon: FileText, roles: CITIZEN_ROLES },
  { to: '/dashboard/notifications', label: t("Notifications"), icon: Bell, roles: CITIZEN_ROLES },
  { to: '/dashboard/profile', label: t("Profile"), icon: UserRound, roles: CITIZEN_ROLES },
  { to: '/dashboard/settings', label: t("Settings"), icon: Settings, roles: CITIZEN_ROLES },
];

const getAdminNav = () => [
  { to: '/admin', label: t("Overview"), icon: LayoutDashboard, end: true, roles: STAFF_ROLES },
  { to: '/admin/reports', label: t("Reports"), icon: FileText, roles: STAFF_ROLES },
  { to: '/admin/users', label: t("Users"), icon: Users, roles: ADMIN_ROLES },
  { to: '/admin/categories', label: t("Categories"), icon: Tags, roles: STAFF_ROLES },
  { to: '/admin/notifications', label: t("Notifications"), icon: Bell, roles: STAFF_ROLES },
  { to: '/admin/settings', label: t("Settings"), icon: Settings, roles: ADMIN_ROLES },
];

function Shortcut({ to, icon, label, onNavigate }) {
  const Icon = icon;
  return (
    <SidebarMenuItem>
      <Link to={to} onClick={onNavigate} className="group/shortcut block">
        <SidebarMenuButton className="dash-nav-item !min-h-10 !rounded-xl px-2.5 text-muted-foreground hover:text-foreground">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-muted/70 text-muted-foreground transition-colors duration-200 group-hover/shortcut:bg-primary/10 group-hover/shortcut:text-primary">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity duration-200 group-hover/shortcut:opacity-60" aria-hidden />
        </SidebarMenuButton>
      </Link>
    </SidebarMenuItem>
  );
}

function SidebarNavContent({ variant }) {
  const { t } = useLanguage();
  const user = useSelector(selectCurrentUser);
  const items = (variant === 'admin' ? getAdminNav() : getCitizenNav())
    .filter((item) => canAccess(item.roles, user?.role));
  const { setMobileOpen, isMobile } = useSidebar();
  const close = () => { if (isMobile) setMobileOpen(false); };
  const [logout] = useLogoutMutation();
  const navigate = useNavigate();
  const isAdmin = variant === 'admin';
  const citizenNotifications = useGetNotificationsQuery({ page: 1, limit: 6 }, { skip: isAdmin });
  const staffNotifications = useGetAdminNotificationsQuery({ page: 1, limit: 6 }, { skip: !isAdmin });
  const notificationData = isAdmin ? staffNotifications.data : citizenNotifications.data;
  const unread = notificationData?.data?.unreadCount || 0;

  return (
    <>
      <SidebarHeader className="relative flex h-20 flex-row items-center gap-0 overflow-hidden border-b border-border/70 bg-card/90 px-4 py-0 backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent" aria-hidden />
        <div className="relative">
          <Logo
            compact
            className="px-1 py-1"
            badge={
              <Badge variant={variant === 'admin' ? 'default' : 'secondary'} className="gap-1.5 rounded-full border-border/60 px-2.5 py-0.5 text-[10px] shadow-sm">
                <ShieldCheck className="h-3 w-3" aria-hidden />
                {variant === 'admin' ? t('Admin console') : t('Citizen dashboard')}
              </Badge>
            }
          />
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-4 px-3 py-4">
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="mb-1 h-auto px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/70">
            {t('Workspace')}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {items.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <NavLink to={item.to} end={item.end} onClick={() => close()} className="group/block block">
                    {({ isActive }) => (
                      <SidebarMenuButton isActive={isActive} tooltip={item.label} className="dash-nav-item !min-h-11 !rounded-xl px-2.5">
                        <span
                          className={cn(
                            'grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors duration-200',
                            isActive
                              ? 'bg-white/20 text-sidebar-primary-foreground'
                              : 'bg-primary/10 text-primary group-hover/block:bg-primary/15',
                          )}
                        >
                          <item.icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1 truncate font-semibold">{item.label}</span>
                        {item.to.endsWith('/notifications') && unread > 0 && (
                          <span className="ml-auto rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm ring-2 ring-sidebar/60">{unread}</span>
                        )}
                        <ChevronRight
                          className={cn(
                            'h-3.5 w-3.5 shrink-0 transition-all duration-200',
                            isActive
                              ? 'translate-x-0 opacity-70'
                              : '-translate-x-1 opacity-0 group-hover/block:translate-x-0 group-hover/block:opacity-60',
                          )}
                          aria-hidden
                        />
                      </SidebarMenuButton>
                    )}
                  </NavLink>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="mb-1 h-auto px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground/70">
            {t('Shortcuts')}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <Shortcut to="/report-issue" icon={Plus} label={t('New report')} onNavigate={close} />
              <Shortcut to="/" icon={Home} label={t('Back to site')} onNavigate={close} />
              {variant === 'admin' && <Shortcut to="/dashboard" icon={ArrowLeft} label={t('Citizen view')} onNavigate={close} />}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/70 bg-card/40 p-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-card/70 p-2.5 shadow-sm backdrop-blur">
          <Avatar className="h-9 w-9 ring-2 ring-primary/15">
            {user?.profileImage && <AvatarImage src={user.profileImage} alt="" />}
            <AvatarFallback className="bg-gradient-to-br from-primary to-primary/70 text-[11px] font-semibold text-primary-foreground">
              {getInitials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold tracking-tight">{user?.name}</p>
            <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-card/70 p-1.5 shadow-sm">
          <Button
            variant="ghost"
            className="dash-nav-item w-full justify-start gap-2.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={async () => { await logout(); toast.success(t('Signed out')); navigate('/'); }}
          >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-destructive/10 text-destructive"><LogOut className="h-4 w-4" /></span>
            <span className="flex-1 text-left font-semibold">{t('Sign out')}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-50" aria-hidden />
          </Button>
        </div>
      </SidebarFooter>
    </>
  );
}

function DashboardSidebar({ variant }) {
  return (
    <>
      {/* Mobile off-canvas sheet */}
      <Sidebar>
        <SidebarNavContent variant={variant} />
      </Sidebar>
      {/* Persistent desktop sidebar */}
      <SidebarDesktop>
        <SidebarNavContent variant={variant} />
      </SidebarDesktop>
    </>
  );
}

function DashboardHeader({ variant }) {
  const { t } = useLanguage();
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);
  const pageTitle = segments.length > 1 ? segments.slice(1).join(' / ').replaceAll('-', ' ') : t("Overview");

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-3 border-b border-border/70 bg-card/90 px-4 backdrop-blur-xl sm:px-6">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent" />
      <SidebarTrigger />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{variant === 'admin' ? t("Admin") : t("Dashboard")}</p>
        <h1 className="truncate text-sm font-semibold capitalize sm:text-base">{pageTitle}</h1>
      </div>
      <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
        <Link to="/report-issue"><Plus className="h-4 w-4" />{t("New report")}</Link>
      </Button>
      <NotificationBell variant={variant} />
      <AccountMenu compact />
    </header>
  );
}

function DashboardContent({ variant }) {
  const location = useLocation();
  const outlet = useOutlet();
  const { state } = useSidebar();
  return (
    <SidebarInset className={cn('min-w-0 transition-[padding] duration-200', state === 'expanded' && 'md:pl-[var(--sidebar-width)]')}>
      <DashboardHeader variant={variant} />
      <div data-page-content className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>
            {outlet}
          </PageTransition>
        </AnimatePresence>
      </div>
    </SidebarInset>
  );
}

export default function DashboardLayout({ variant = 'citizen' }) {
  return (
    <SidebarProvider>
      <DashboardSidebar variant={variant} />
      <DashboardContent variant={variant} />
    </SidebarProvider>
  );
}
