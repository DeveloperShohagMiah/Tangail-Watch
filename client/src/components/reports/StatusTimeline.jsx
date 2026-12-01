import { Check, Circle, Clock3, ShieldCheck, Send, Wrench, PartyPopper, X, XCircle } from 'lucide-react';
import { cn, formatDateTime, statusLabel } from '@/lib/utils.js';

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
    <ol className="relative space-y-3">
      <span className="pointer-events-none absolute bottom-6 left-[1.1rem] top-6 w-px bg-gradient-to-b from-primary/10 via-primary/40 to-primary/10" />
      {entries.map((entry, index) => {
        // Public payloads expose `status`, while owner/admin payloads expose `to`.
        const status = entry.status || entry.to || '';
        const Icon = icons[status] || Check;
        const isLatest = index === entries.length - 1;
        const isRejected = status === 'rejected';
        const isFinished = !isLatest || status === 'resolved' || isRejected;
        return (
          <li key={`${status}-${entry.changedAt}-${index}`} className="relative flex items-start gap-4">
            <span
              className={cn(
                'relative z-10 mt-3 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 shadow-sm',
                isFinished && !isRejected && 'border-primary bg-primary text-primary-foreground',
                isFinished && isRejected && 'border-destructive bg-destructive text-destructive-foreground',
                !isFinished && 'border-primary/40 bg-card text-primary ring-4 ring-primary/10',
              )}
            >
              {isFinished ? (
                isRejected ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" strokeWidth={3} />
              ) : (
                <Icon className="h-3.5 w-3.5" />
              )}
            </span>
            <div
              className={cn(
                'min-w-0 flex-1 rounded-xl border p-3.5 transition-colors',
                isLatest
                  ? 'border-primary/30 bg-gradient-to-r from-primary/8 to-transparent shadow-sm'
                  : 'border-border/60 bg-card/50',
              )}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className={cn('text-sm font-extrabold', isRejected && 'text-destructive')}>{statusLabel(status)}</p>
                <p className="text-[11px] font-medium text-muted-foreground">{formatDateTime(entry.changedAt)}</p>
              </div>
              {entry.message && (
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{entry.message}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
