import { Badge } from '@/components/ui/badge.jsx';
import { statusLabel, statusTone } from '@/lib/utils.js';

export function StatusBadge({ status, className }) {
  return <Badge variant={statusTone(status)} className={className}>{statusLabel(status)}</Badge>;
}
