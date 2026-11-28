import { cn } from '@/lib/utils.js';

function Skeleton({ className, ...props }) {
  return <div className={cn('skeleton-shimmer rounded-lg bg-muted', className)} {...props} />;
}

export { Skeleton };
