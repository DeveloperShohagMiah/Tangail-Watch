import { Badge } from '@/components/ui/badge.jsx';
import { statusLabel, statusTone } from '@/lib/utils.js';

export function StatusBadge({ status, className }) {
  return (
    <Badge variant={statusTone(status)} className={className}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70" aria-hidden />
      {statusLabel(status)}
    </Badge>
  );
}
