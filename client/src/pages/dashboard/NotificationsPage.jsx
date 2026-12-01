import * as React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from '@/lib/toast.jsx';
import { Bell, CheckCheck, FileText, ShieldAlert, Info as InfoIcon, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { EmptyState, ErrorState } from '@/components/common/StateViews.jsx';
import { PaginationControls } from '@/components/common/PaginationControls.jsx';
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationMutation,
} from '@/features/notifications/notificationsApi.js';
import { api } from '@/app/api.js';
import { cn, timeAgo, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader.jsx';
const iconFor = (type) => ({ moderation: ShieldAlert, abuse: ShieldAlert, system: InfoIcon }[type] || FileText);

export default function NotificationsPage() {
  const { t } = useLanguage();
  const [page, setPage] = React.useState(1);
  const dispatch = useDispatch();
  const { data, isLoading, isError, error, refetch } = useGetNotificationsQuery({ page, limit: 20 });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();
  const [removeNotification] = useDeleteNotificationMutation();
  const items = data?.data?.notifications || [];
  const meta = data?.meta;

  const handleMarkAll = async () => {
    try {
      await markAllRead().unwrap();
      dispatch(api.util.invalidateTags(['Notification']));
      toast.success(t("All notifications marked as read"));
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const handleRead = async (id) => {
    try { await markRead(id).unwrap(); } catch { /* ignore */ }
  };

  const handleDelete = async (id) => {
    try {
      await removeNotification(id).unwrap();
      toast.success(t("Notification removed"));
    } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={t('Notifications')}
        description={t('Updates about your reports and account.')}
        icon={Bell}
        action={data?.data?.unreadCount > 0 ? <Button variant="outline" size="sm" className="rounded-md" onClick={handleMarkAll}><CheckCheck className="h-4 w-4" />{t('Mark all as read')}</Button> : null}
      />

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}</div>
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : items.length ? (
        <Card>
          <CardContent className="divide-y p-0">
            {items.map((item) => {
              const Icon = iconFor(item.type);
              return (
                <div key={item._id} className={cn('flex gap-4 p-4 transition-colors', !item.isRead && 'bg-primary/[0.03]')}>
                  <div className={cn('grid h-10 w-10 shrink-0 self-start place-items-center rounded-xl', item.isRead ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary')}><Icon className="h-4 w-4" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={cn('text-sm', item.isRead ? 'font-medium' : 'font-semibold')}>{item.title}</p>
                      {!item.isRead && <Badge variant="default" className="px-1.5 py-0 text-[10px]">{t("New")}</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{item.message}</p>
                    <p className="mt-1.5 text-xs text-muted-foreground">{timeAgo(item.createdAt)}</p>
                    <div className="mt-2 flex gap-3">
                      {item.relatedReport && (
                        <Button asChild variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => handleRead(item._id)}>
                          <Link to={`/dashboard/my-reports/${item.relatedReport}`}>{t("View report")}</Link>
                        </Button>
                      )}
                      {!item.isRead && <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => handleRead(item._id)}>{t("Mark as read")}</Button>}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground" onClick={() => handleDelete(item._id)} aria-label={t("Delete notification")}><Trash2 className="h-4 w-4" /></Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : (
        <EmptyState icon={Bell} title={t("No notifications yet")} description={t("When your reports receive updates, you will see them here.")} />
      )}
      {meta && <PaginationControls meta={meta} onPageChange={setPage} />}
    </div>
  );
}
