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
    <ol className="relative">
      {entries.map((entry, index) => {
        // Public payloads expose `status`, while owner/admin payloads expose `to`.
        const status = entry.status || entry.to || '';
        const Icon = icons[status] || Check;
        const isLatest = index === entries.length - 1;
        const isRejected = status === 'rejected';
        const isComplete = !isLatest || status === 'resolved' || isRejected;
        const isCurrent = isLatest && !isRejected && status !== 'resolved';

        return (
          <li key={`${status}-${entry.changedAt}-${index}`} className="relative flex gap-4 pb-4 last:pb-0">
            {/* Connector is centered on the 36px icon (centre = 18px). */}
            {!isLatest && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute bottom-0 left-[17px] top-9 w-[2px] rounded-full',
                  isRejected
                    ? 'bg-gradient-to-b from-destructive/50 to-destructive/10'
                    : 'bg-gradient-to-b from-primary/60 via-primary/30 to-primary/10',
                )}
              />
            )}

            <span
              className={cn(
                'relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 transition-all duration-300',
                isComplete && !isRejected && 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20',
                isComplete && isRejected && 'border-destructive bg-destructive text-destructive-foreground shadow-md shadow-destructive/20',
                isCurrent && 'border-primary/60 bg-primary/10 text-primary ring-4 ring-primary/10',
                !isComplete && !isCurrent && 'border-border bg-card text-muted-foreground',
              )}
            >
              {isComplete ? (
                isRejected ? <X className="h-4 w-4" strokeWidth={3} /> : <Check className="h-4 w-4" strokeWidth={3} />
              ) : (
                <Icon className="h-4 w-4" strokeWidth={2.25} />
              )}
              {isCurrent && (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-primary" aria-hidden="true" />
              )}
            </span>

            <div
              className={cn(
                'relative min-w-0 flex-1 overflow-hidden rounded-xl border p-4 transition-all duration-300',
                isLatest
                  ? 'border-primary/30 bg-gradient-to-r from-primary/[0.07] via-primary/[0.03] to-transparent shadow-sm'
                  : 'border-border/70 bg-card/60',
                isRejected && 'border-destructive/30 bg-destructive/5',
              )}
            >
              {isLatest && <span className="absolute inset-y-0 left-0 w-1 rounded-l-xl bg-primary/70" aria-hidden="true" />}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={cn('text-sm font-extrabold tracking-tight', isRejected && 'text-destructive')}>{statusLabel(status)}</p>
                  {isLatest && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                        isRejected ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary',
                      )}
                    >
                      {t(isRejected ? 'Not published' : status === 'resolved' ? 'Completed' : 'Current')}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium tabular-nums text-muted-foreground">{formatDateTime(entry.changedAt)}</span>
              </div>
              {entry.message && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{entry.message}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
