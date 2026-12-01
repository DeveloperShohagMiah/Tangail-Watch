import { Outlet, Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
import { PageTransition } from '@/components/common/PageTransition.jsx';
import { selectCurrentUser } from '@/features/auth/authSlice.js';
import { useLogoutMutation } from '@/features/auth/authApi.js';
import { useGetNotificationsQuery } from '@/features/notifications/notificationsApi.js';
import { cn, getInitials } from '@/lib/utils.js';

import { t } from '@/utils/localization.js';
import { useLanguage } from '@/hooks/useLanguage.js';
const getCitizenNav = () => [
  { to: '/dashboard', label: t("Overview"), icon: LayoutDashboard, end: true },
  { to: '/dashboard/my-reports', label: t("My reports"), icon: FileText },
  { to: '/dashboard/notifications', label: t("Notifications"), icon: Bell },
  { to: '/dashboard/profile', label: t("Profile"), icon: UserRound },
  { to: '/dashboard/settings', label: t("Settings"), icon: Settings },
];

const getAdminNav = () => [
  { to: '/admin', label: t("Overview"), icon: LayoutDashboard, end: true },
  { to: '/admin/reports', label: t("Reports"), icon: FileText },
  { to: '/admin/users', label: t("Users"), icon: Users },
  { to: '/admin/categories', label: t("Categories"), icon: Tags },
  { to: '/admin/notifications', label: t("Notifications"), icon: Bell },
  { to: '/admin/settings', label: t("Settings"), icon: Settings },
];

function SidebarNavContent({ variant }) {
  const { t } = useLanguage();
  const items = variant === 'admin' ? getAdminNav() : getCitizenNav();
  const { setMobileOpen, isMobile } = useSidebar();
  const close = () => { if (isMobile) setMobileOpen(false); };
  const [logout] = useLogoutMutation();
  const navigate = useNavigate();
  const { data: notificationData } = useGetNotificationsQuery(undefined);
  const unread = notificationData?.data?.unreadCount || 0;

  return (
    <>
      <SidebarHeader className="border-b">
        <Logo compact className="px-1 py-1" />
        <div className="mt-3 flex items-center gap-2 px-1">
          <Badge variant={variant === 'admin' ? 'default' : 'secondary'} className="gap-1">
            <ShieldCheck className="h-3 w-3" /> {variant === 'admin' ? t("Admin console") : t("Citizen dashboard")}
          </Badge>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("Workspace")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <NavLink to={item.to} end={item.end} onClick={() => close()}>
                    {({ isActive }) => (
                      <SidebarMenuButton isActive={isActive} tooltip={item.label}>
                        <item.icon />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.to.endsWith('/notifications') && unread > 0 && (
                          <span className="ml-auto rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-extrabold text-white">{unread}</span>
                        )}
                      </SidebarMenuButton>
                    )}
                  </NavLink>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>{t("Shortcuts")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <Link to="/report-issue" onClick={() => close()}>
                  <SidebarMenuButton><Plus />{t("New report")}</SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Link to="/" onClick={() => close()}>
                  <SidebarMenuButton><Home />{t("Back to site")}</SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
              {variant === 'admin' && (
                <SidebarMenuItem>
                  <Link to="/dashboard" onClick={() => close()}>
                    <SidebarMenuButton><ArrowLeft />{t("Citizen view")}</SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t">
        <Button
          variant="ghost"
          className="dash-nav-item w-full justify-start gap-2 text-muted-foreground"
          onClick={async () => { await logout(); toast.success(t("Signed out")); navigate('/'); }}
        >
          <LogOut />{t("Sign out")}</Button>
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
  const user = useSelector(selectCurrentUser);
  const { data } = useGetNotificationsQuery(undefined);
  const unread = data?.data?.unreadCount || 0;
  const segments = location.pathname.split('/').filter(Boolean);
  const pageTitle = segments.length > 1 ? segments.slice(1).join(' / ').replaceAll('-', ' ') : t("Overview");

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/70 bg-card/90 px-4 backdrop-blur-xl sm:px-6">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent" />
      <SidebarTrigger />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{variant === 'admin' ? t("Admin") : t("Dashboard")}</p>
        <h1 className="truncate text-sm font-semibold capitalize sm:text-base">{pageTitle}</h1>
      </div>
      <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
        <Link to="/report-issue"><Plus className="h-4 w-4" />{t("New report")}</Link>
      </Button>
      <Link to={variant === 'admin' ? '/admin/notifications' : '/dashboard/notifications'} className="relative rounded-md p-2 text-muted-foreground hover:bg-muted" aria-label={t("Notifications")}>
        <Bell className="h-4 w-4" />
        {unread > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-extrabold text-white ring-2 ring-card">{unread}</span>}
      </Link>
      <Link to="/dashboard/profile" className="flex items-center gap-2">
        <Avatar className="h-9 w-9 ring-2 ring-primary/20 ring-offset-2 ring-offset-card">
          {user?.profileImage && <AvatarImage src={user.profileImage} alt="" />}
          <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-32 truncate text-sm font-medium lg:inline">{user?.name}</span>
      </Link>
    </header>
  );
}

function DashboardContent({ variant }) {
  const location = useLocation();
  const { state } = useSidebar();
  return (
    <SidebarInset className={cn('min-w-0 transition-[padding] duration-200', state === 'expanded' && 'md:pl-[var(--sidebar-width)]')}>
      <DashboardHeader variant={variant} />
      <div data-page-content className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>
            <Outlet />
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
