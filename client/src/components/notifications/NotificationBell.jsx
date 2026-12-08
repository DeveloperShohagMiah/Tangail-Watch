import * as React from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Inbox, Radio } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import NotificationItem from './NotificationItem.jsx';
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkNotificationUnreadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationMutation,
} from '@/features/notifications/notificationsApi.js';
import {
  useGetAdminNotificationsQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAdminNotificationUnreadMutation,
  useMarkAllAdminNotificationsReadMutation,
  useDeleteAdminNotificationMutation,
} from '@/features/admin/adminApi.js';
import { toast } from '@/lib/toast.jsx';
import { errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

export default function NotificationBell({ variant = 'citizen' }) {
  const { t } = useLanguage();
  const [open, setOpen] = React.useState(false);
  const isAdmin = variant === 'admin';

  // Both hooks are always called; the unused one is skipped so the badge uses
  // the right count (staff acknowledgement vs. recipient read state).
  const citizen = useGetNotificationsQuery({ page: 1, limit: 6 }, { skip: isAdmin });
  const staff = useGetAdminNotificationsQuery({ page: 1, limit: 6 }, { skip: !isAdmin });
  const { data, isLoading, isError, error, refetch } = isAdmin ? staff : citizen;

  const [markRead] = useMarkNotificationReadMutation();
  const [markUnread] = useMarkNotificationUnreadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();
  const [removeNotification] = useDeleteNotificationMutation();
  const [markStaffRead] = useMarkAdminNotificationReadMutation();
  const [markStaffUnread] = useMarkAdminNotificationUnreadMutation();
  const [markAllStaffRead] = useMarkAllAdminNotificationsReadMutation();
  const [removeStaffNotification] = useDeleteAdminNotificationMutation();

  const items = data?.data?.notifications || [];
  const unread = data?.data?.unreadCount || 0;

  const run = async (action, message) => {
    try {
      await action().unwrap();
      if (message) toast.success(t(message));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const runRead = (id) => run(() => (isAdmin ? markStaffRead(id) : markRead(id)));
  const runUnread = (id) => run(() => (isAdmin ? markStaffUnread(id) : markUnread(id)), 'Notification marked as unread');
  const runDelete = (id) => run(() => (isAdmin ? removeStaffNotification(id) : removeNotification(id)), 'Notification removed');
  const runMarkAll = () => run(() => (isAdmin ? markAllStaffRead() : markAllRead()), 'All notifications marked as read');

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`${t('Notifications')}${unread ? ` (${unread})` : ''}`}
        >
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-extrabold text-white ring-2 ring-card">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden p-0">
        <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-primary/10 to-transparent px-4 py-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-bold">
              {t('Notifications')}
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
                <Radio className="h-3 w-3" />{t('Notifications are live')}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {unread > 0 ? t('{count} unread', { count: unread }) : t('You are all caught up')}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-7 shrink-0 px-2 text-xs"
            disabled={!unread}
            onClick={runMarkAll}
          >
            <CheckCheck className="mr-1 h-3.5 w-3.5" />{t('Mark all as read')}
          </Button>
        </div>
        <Separator />

        {isLoading ? (
          <div className="space-y-3 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
        ) : isError ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            <p>{errorMessage(error)}</p>
            <Button variant="link" size="sm" className="mt-2" onClick={() => refetch()}>{t('Try again')}</Button>
          </div>
        ) : items.length ? (
          <div className="divide-y">
            {items.map((item) => (
              <NotificationItem
                key={item.id || item._id}
                notification={item}
                variant={variant}
                compact
                onRead={runRead}
                onUnread={runUnread}
                onDelete={runDelete}
                onNavigate={() => setOpen(false)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Inbox className="h-5 w-5" /></div>
            <p className="text-sm font-bold">{t('You are all caught up')}</p>
            <p className="text-xs text-muted-foreground">{t('When your reports receive updates, you will see them here.')}</p>
          </div>
        )}
        <Separator />
        <div className="p-2 text-center">
          <Button asChild variant="ghost" size="sm" className="w-full text-xs font-bold text-primary" onClick={() => setOpen(false)}>
            <Link to={isAdmin ? '/admin/notifications' : '/dashboard/notifications'}>
              {t('View all notifications')}
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
