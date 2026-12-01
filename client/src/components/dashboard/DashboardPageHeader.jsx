import * as React from 'react';
import { cn } from '@/lib/utils.js';

/** Compact, consistent page header for dashboard list and settings views. */
export default function DashboardPageHeader({ title, description, icon: Icon, action, className }) {
  return (
    <div className={cn('relative flex flex-wrap items-end justify-between gap-4 overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-r from-card via-card to-primary/[0.06] px-5 py-4 shadow-[0_1px_2px_rgba(16,65,48,0.04),0_10px_28px_-22px_rgba(16,65,48,0.3)]', className)}>
      <span className="pointer-events-none absolute inset-y-3 left-0 w-1 rounded-r-full bg-gradient-to-b from-primary to-emerald-400" />
      <div className="flex min-w-0 items-center gap-3.5">
        {Icon && (
          <span className="grid h-12 w-11 shrink-0 place-items-center rounded-md bg-primary/10 text-primary ring-1 ring-primary/10">
            <Icon className="h-5 w-5" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-xl font-extrabold tracking-tight sm:text-2xl">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
