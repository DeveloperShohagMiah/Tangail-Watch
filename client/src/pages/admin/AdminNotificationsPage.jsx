import * as React from 'react';
import { CheckCheck, Radio, Search, ShieldAlert } from 'lucide-react';
import { toast } from '@/lib/toast.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { EmptyState, ErrorState } from '@/components/common/StateViews.jsx';
import { PaginationControls } from '@/components/common/PaginationControls.jsx';
import NotificationItem from '@/components/notifications/NotificationItem.jsx';
import {
  useGetAdminNotificationsQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAdminNotificationUnreadMutation,
  useMarkAllAdminNotificationsReadMutation,
  useDeleteAdminNotificationMutation,
} from '@/features/admin/adminApi.js';
import { errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader.jsx';

export default function AdminNotificationsPage() {
  const { t } = useLanguage();
  const [page, setPage] = React.useState(1);
  const [filter, setFilter] = React.useState('all');
  const [search, setSearch] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  React.useEffect(() => {
    setPage(1);
  }, [filter, debouncedSearch]);

  const { data, isLoading, isError, error, refetch, isFetching } = useGetAdminNotificationsQuery({
    page,
    limit: 10,
    isRead: filter === 'all' ? undefined : filter === 'read',
    search: debouncedSearch,
  });
  const [markRead] = useMarkAdminNotificationReadMutation();
  const [markUnread] = useMarkAdminNotificationUnreadMutation();
  const [markAllRead] = useMarkAllAdminNotificationsReadMutation();
  const [removeNotification] = useDeleteAdminNotificationMutation();

  const items = data?.data?.notifications || [];
  const meta = data?.meta;
  const unreadCount = data?.data?.unreadCount || 0;

  const run = async (action, message) => {
    try {
      await action().unwrap();
      if (message) toast.success(t(message));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={t('Notifications')}
        description={t('Platform activity and moderation events.')}
        icon={ShieldAlert}
        action={
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary sm:inline-flex">
              <Radio className="h-3.5 w-3.5" />{t('Notifications are live')}
            </span>
            <Button variant="outline" size="sm" className="rounded-md" disabled={!unreadCount} onClick={() => run(() => markAllRead(), 'All notifications marked as read')}>
              <CheckCheck className="h-4 w-4" />{t('Mark all as read')}
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs value={filter} onValueChange={setFilter}>
              <TabsList>
                <TabsTrigger value="all">{t('All')}</TabsTrigger>
                <TabsTrigger value="unread">{t('Awaiting acknowledgement')}{unreadCount > 0 && <span className="ml-1.5 rounded-full bg-primary/15 px-1.5 text-[10px] text-primary">{unreadCount}</span>}</TabsTrigger>
                <TabsTrigger value="read">{t('Acknowledged')}</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('Search platform activity…')}
                aria-label={t('Search platform activity…')}
              />
            </div>
          </div>

          <div className={`mt-4 transition-opacity ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
            {isLoading ? (
              <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}</div>
            ) : isError ? (
              <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
            ) : items.length ? (
              <div className="divide-y overflow-hidden rounded-xl border">
                {items.map((item) => (
                  <NotificationItem
                    key={item.id || item._id}
                    notification={item}
                    variant="admin"
                    onRead={(id) => run(() => markRead(id))}
                    onUnread={(id) => run(() => markUnread(id), 'Notification marked as unread')}
                    onDelete={(id) => run(() => removeNotification(id), 'Notification removed')}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={search ? Search : ShieldAlert}
                title={search ? t('No matching notifications') : filter === 'all' ? t('No platform notifications') : t('All activity is up to date')}
                description={search ? t('Try a different search') : t('Moderation events and system updates will appear here.')}
              />
            )}
          </div>
        </CardContent>
      </Card>
      {meta && <PaginationControls meta={meta} onPageChange={setPage} />}
    </div>
  );
}
