import * as React from 'react';
import { cn } from '@/lib/utils.js';
import { CountUp } from '@/components/common/CountUp.jsx';

const TONES = {
  primary: { tile: 'bg-primary/10 text-primary', bar: 'bg-gradient-to-r from-primary/40 to-primary' },
  amber: { tile: 'bg-amber-500/10 text-amber-600', bar: 'bg-gradient-to-r from-amber-300 to-amber-500' },
  blue: { tile: 'bg-blue-500/10 text-blue-600', bar: 'bg-gradient-to-r from-sky-300 to-blue-500' },
  emerald: { tile: 'bg-emerald-500/10 text-emerald-600', bar: 'bg-gradient-to-r from-emerald-300 to-emerald-600' },
  violet: { tile: 'bg-violet-500/10 text-violet-600', bar: 'bg-gradient-to-r from-violet-300 to-violet-500' },
};

/** Fixed-height metric tile with a real proportional volume indicator. */
export default function StatCard({ label, value = 0, icon: Icon, tone = 'primary', share = 100, hint, className }) {
  const colors = TONES[tone] || TONES.primary;
  return (
    <div className={cn('dash-stat group relative overflow-hidden rounded-2xl border border-border/70 bg-card/85 p-5 shadow-[0_1px_2px_rgba(16,65,48,0.04),0_12px_30px_-22px_rgba(16,65,48,0.35)]', className)}>
      <span className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent" />
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-md transition-transform duration-500 group-hover:scale-110', colors.tile)}>
          {Icon && <Icon className="h-5 w-5" />}
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <p className="text-[2rem] font-extrabold leading-none tracking-tight tabular-nums">
          <CountUp value={value ?? 0} />
        </p>
        {hint && <p className="pb-1 text-[11px] font-semibold text-muted-foreground">{hint}</p>}
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted/70">
        <div className={cn('h-full rounded-full transition-all duration-700', colors.bar)} style={{ width: `${Math.min(100, Math.max(0, share))}%` }} />
      </div>
    </div>
  );
}
