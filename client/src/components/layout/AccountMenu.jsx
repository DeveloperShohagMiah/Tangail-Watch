import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LayoutDashboard, LogOut, Settings, ShieldCheck, UserRound, ChevronDown } from 'lucide-react';
import { toast } from '@/lib/toast.jsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.jsx';
import { useLogoutMutation } from '@/features/auth/authApi.js';
import { selectCurrentUser } from '@/features/auth/authSlice.js';
import { getInitials, cn } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

function MenuAction({ icon, label, onClick, destructive = false }) {
  const Icon = icon;
  return (
    <DropdownMenuItem
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none transition-colors',
        destructive
          ? 'text-destructive focus:bg-destructive/10'
          : 'text-foreground/80 focus:bg-accent focus:text-foreground',
      )}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
      <span>{label}</span>
    </DropdownMenuItem>
  );
}

export default function AccountMenu({ compact = false }) {
  const { t } = useLanguage();
  const user = useSelector(selectCurrentUser);
  const [logout] = useLogoutMutation();
  const navigate = useNavigate();

  const isStaff = ['admin', 'moderator'].includes(user?.role);

  const handleLogout = async () => {
    await logout();
    toast.success(t('Signed out'));
    navigate('/');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t('Account menu')}
          className={cn(
            'inline-flex items-center rounded-full border-2 border-primary cursor-pointer justify-center bg-card/70 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',

          )}
        >
          <Avatar className="h-7 w-7">
            {user?.profileImage && <AvatarImage src={user.profileImage} alt="" />}
            <AvatarFallback className="bg-muted text-[10px] font-medium text-muted-foreground">
              {getInitials(user?.name)}
            </AvatarFallback>
          </Avatar>

        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-56 rounded-xl border-border bg-popover p-1.5 shadow-lg">
        <div className="flex items-center gap-2.5 px-2.5 py-2">
          <Avatar className="h-8 w-8">
            {user?.profileImage && <AvatarImage src={user.profileImage} alt="" />}
            <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">
              {getInitials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.name}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <div className="my-1 border-t border-border" />

        <div className="space-y-0.5">
          <MenuAction icon={LayoutDashboard} label={t('Dashboard')} onClick={() => navigate('/dashboard')} />
          <MenuAction icon={UserRound} label={t('Profile')} onClick={() => navigate('/dashboard/profile')} />
          <MenuAction icon={Settings} label={t('Settings')} onClick={() => navigate('/dashboard/settings')} />
          {isStaff && <MenuAction icon={ShieldCheck} label={t('Admin panel')} onClick={() => navigate('/admin')} />}
        </div>

        <div className="my-1 border-t border-border" />

        <MenuAction icon={LogOut} label={t('Sign out')} onClick={handleLogout} destructive />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
