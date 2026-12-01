import { ShieldAlert, FileText, Info as InfoIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { EmptyState, ErrorState } from '@/components/common/StateViews.jsx';
import { useGetAdminNotificationsQuery } from '@/features/admin/adminApi.js';
import { cn, timeAgo, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader.jsx';
const iconFor = (type) => ({ moderation: ShieldAlert, abuse: ShieldAlert, system: InfoIcon }[type] || FileText);

export default function AdminNotificationsPage() {
  const { t } = useLanguage();
  const { data, isLoading, isError, error, refetch } = useGetAdminNotificationsQuery();
  const items = data?.data?.notifications || [];

  return (
    <div className="space-y-6">
      <DashboardPageHeader title={t('Notifications')} description={t('Platform activity and moderation events.')} icon={ShieldAlert} />
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}</div>
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : items.length ? (
        <Card><CardContent className="divide-y p-0">
          {items.map((item) => {
            const Icon = iconFor(item.type);
            return (
              <div key={item._id} className="flex gap-4 p-4">
                <div className="grid h-10 w-10 shrink-0 self-start place-items-center rounded-xl bg-muted text-muted-foreground"><Icon className="h-4 w-4" /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={cn('text-sm', item.isRead ? 'font-medium' : 'font-semibold')}>{item.title}</p>
                    {!item.isRead && <Badge className="px-1.5 py-0 text-[10px]">{t("New")}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{timeAgo(item.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </CardContent></Card>
      ) : <EmptyState title={t("No platform notifications")} description={t("Moderation events and system updates will appear here.")} />}
    </div>
  );
}
