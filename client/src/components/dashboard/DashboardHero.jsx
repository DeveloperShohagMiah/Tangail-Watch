import * as React from 'react';
import { cn } from '@/lib/utils.js';

/** Signature banner used at the top of dashboard overview pages. */
export default function DashboardHero({ eyebrow, title, description, action, meta, icon: Icon, className }) {
  return (
    <section className={cn('dash-hero px-5 py-6 sm:px-8 sm:py-8', className)}>
      <div className="pointer-events-none absolute inset-0 gradient-mesh-dark opacity-60" />
      <div className="pointer-events-none absolute inset-0 grid-pattern opacity-[0.16]" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -bottom-12 -right-4 h-40 w-40 rounded-full border border-white/10" />
      <div className="noise-layer" />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-50 backdrop-blur">
              {Icon && <Icon className="h-3 w-3" />}
              {eyebrow}
            </p>
          )}
          <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[2.15rem]">
            {title}
          </h2>
          {description && (
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-white/70">{description}</p>
          )}
          {meta && (
            <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-white/60">
              {meta}
            </div>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  );
}
