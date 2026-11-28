import { Check, Circle, Clock3, ShieldCheck, Send, Wrench, PartyPopper, X, XCircle } from 'lucide-react';
import { cn, formatDateTime } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
const icons = {
  submitted: Circle,
  under_review: Clock3,
  verified: ShieldCheck,
  forwarded: Send,
  in_progress: Wrench,
  resolved: PartyPopper,
  rejected: XCircle,
};

export function StatusTimeline({ history = [] }) {
  const { t } = useLanguage();
  const entries = [...history].sort((a, b) => new Date(a.changedAt) - new Date(b.changedAt));
  if (!entries.length) {
    return <p className="text-sm text-muted-foreground">{t("No status updates yet.")}</p>;
  }

  return (
    <ol className="relative space-y-5 border-l pl-6">
      {entries.map((entry, index) => {
        const Icon = icons[entry.status] || Check;
        const isLatest = index === entries.length - 1;
        // A step is finished once the report has moved past it, or when the
        // report has reached a terminal state (resolved / rejected).
        const isRejected = entry.status === 'rejected';
        const isFinished = !isLatest || entry.status === 'resolved' || isRejected;
        return (
          <li key={`${entry.status}-${entry.changedAt}`} className="relative">
            <span
              className={cn(
                'absolute -left-9 top-0 flex h-6 w-6 items-center justify-center rounded-full border-2',
                isFinished && !isRejected && 'border-primary bg-primary text-primary-foreground',
                isFinished && isRejected && 'border-destructive bg-destructive text-destructive-foreground',
                !isFinished && 'border-primary bg-card text-primary',
              )}
            >
              {isFinished ? (
                isRejected ? <X className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />
              ) : (
                <Icon className="h-3 w-3" />
              )}
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium capitalize">{entry.status?.replaceAll('_', ' ')}</p>
              <p className="text-xs text-muted-foreground">{formatDateTime(entry.changedAt)}</p>
            </div>
            {entry.message && <p className="mt-1 text-sm text-muted-foreground">{entry.message}</p>}
          </li>
        );
      })}
    </ol>
  );
}
