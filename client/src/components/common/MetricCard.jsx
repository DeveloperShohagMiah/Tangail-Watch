import * as React from 'react';
import { cn } from '@/lib/utils.js';
import { CountUp } from './CountUp.jsx';

const TONES = {
  primary: 'from-primary/25 to-primary/5 text-primary',
  emerald: 'from-emerald-500/25 to-emerald-500/5 text-emerald-600',
  amber: 'from-amber-400/30 to-amber-400/5 text-amber-600',
  blue: 'from-blue-500/25 to-blue-500/5 text-blue-600',
  violet: 'from-violet-500/25 to-violet-500/5 text-violet-600',
};

/** Compact, fixed-height metric tile used across public overview sections. */
export default function MetricCard({ label, value, icon: Icon, tone = 'primary', index, className }) {
  const colors = TONES[tone] || TONES.primary;
  return (
    <div className={cn('premium-card group relative flex h-36 flex-col justify-between overflow-hidden rounded-2xl p-5', className)}>
      <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <span className={cn('pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br blur-2xl transition-transform duration-700 group-hover:scale-150', colors)} />

      <div className="relative flex items-start justify-between">
        <span className={cn('grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ring-1 ring-inset ring-white/20', colors)}>
          {Icon && <Icon className="h-5 w-5" />}
        </span>
        {index !== undefined && (
          <span className="text-3xl font-black leading-none tracking-tight text-foreground/[0.05]">0{index + 1}</span>
        )}
      </div>

      <div className="relative">
        <p className="text-3xl font-extrabold leading-none tracking-tight tabular-nums">
          <CountUp value={value ?? 0} />
        </p>
        <p className="mt-2 truncate text-[11px] font-semibold text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
