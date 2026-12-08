import * as React from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCheck, FileText, Info as InfoIcon, ShieldAlert, Trash2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { cn, timeAgo } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

const iconFor = (type) => ({ moderation: ShieldAlert, abuse: ShieldAlert, system: InfoIcon }[type] || FileText);

export default function NotificationItem({
  notification,
  variant = 'citizen',
  onRead,
  onUnread,
  onDelete,
  onNavigate,
  compact = false,
}) {
  const { t } = useLanguage();
  const id = notification.id || notification._id;
  const unread = variant === 'admin' ? !notification.isStaffRead : !notification.isRead;
  const readAt = variant === 'admin' ? notification.staffReadAt : notification.readAt;
  const Icon = iconFor(notification.type);
  const reportPath = variant === 'admin' ? `/admin/reports/` : `/dashboard/my-reports/`;

  return (
    <div
      className={cn(
        'group flex gap-3 px-4 transition-colors',
        compact ? 'py-3' : 'py-4',
        unread ? 'bg-primary/[0.045]' : 'hover:bg-muted/40',
      )}
    >
      <div
        className={cn(
          'grid h-9 w-9 shrink-0 self-start place-items-center rounded-xl',
          unread ? 'bg-primary/12 text-primary ring-1 ring-primary/15' : 'bg-muted text-muted-foreground',
        )}
      >
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className={cn('text-sm leading-snug', unread ? 'font-bold text-foreground' : 'font-medium text-foreground/85')}>
            {notification.title}
          </p>
          {unread && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label={t('Unread')} />}
        </div>
        {!compact && <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{notification.message}</p>}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <span>{timeAgo(notification.createdAt)}</span>
          {!unread && readAt && (
            <span className="inline-flex items-center gap-1"><Check className="h-3 w-3" />{t('Read')}</span>
          )}
          {variant === 'admin' && notification.isStaffRead && (
            <span className="inline-flex items-center gap-1"><CheckCheck className="h-3 w-3" />{t('Acknowledged')}</span>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {notification.relatedReport && (
            <Button
              asChild
              variant="link"
              size="sm"
              className="h-auto p-0 text-xs font-bold"
              onClick={() => {
                if (unread) onRead?.(id);
                onNavigate?.();
              }}
            >
              <Link to={`${reportPath}${notification.relatedReport}`}>{t('View report')}</Link>
            </Button>
          )}
          {unread ? (
            onRead && (
              <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => onRead(id)}>
                <CheckCheck className="mr-1 h-3.5 w-3.5" />{t('Mark as read')}
              </Button>
            )
          ) : (
            onUnread && (
              <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => onUnread(id)}>
                <Undo2 className="mr-1 h-3.5 w-3.5" />{t('Mark as unread')}
              </Button>
            )
          )}
        </div>
      </div>

      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-muted-foreground opacity-60 transition-opacity hover:text-destructive group-hover:opacity-100"
          onClick={() => onDelete(id)}
          aria-label={t('Delete notification')}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

export function NotificationTypeBadge({ type }) {
  const { t } = useLanguage();
  const labels = {
    report_update: t('Report update'),
    moderation: t('Report not published'),
    system: t('System'),
    abuse: t('Report flagged'),
  };
  return <Badge variant="secondary" className="text-[10px]">{labels[type] || t('New notification')}</Badge>;
}
