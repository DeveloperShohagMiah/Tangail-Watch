import { cn } from '@/lib/utils.js';
import { Reveal } from './Reveal.jsx';

export function SectionHeading({ eyebrow, title, description, align = 'left', inverted = false, className, action }) {
  const centered = align === 'center';

  return (
    <Reveal
      className={cn(
        'flex flex-col gap-4',
        centered ? 'items-center text-center' : 'items-start text-left',
        action && 'sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {eyebrow && (
          <div className={cn('mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1', centered && 'justify-center')}>
            <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_15%,transparent)]" />
            <p className={cn('text-[10px] font-extrabold uppercase tracking-[0.2em]', inverted ? 'text-emerald-200' : 'text-primary')}>
              {eyebrow}
            </p>
          </div>
        )}
        <h2
          className={cn(
            'text-balance text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.75rem]',
            inverted ? 'text-white' : 'text-foreground',
          )}
        >
          {title}
        </h2>
        {description && (
          <p className={cn('mt-4 text-pretty text-sm leading-relaxed sm:text-base', inverted ? 'text-white/70' : 'text-muted-foreground')}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
