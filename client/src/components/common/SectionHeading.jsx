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
          <div className={cn('mb-3 inline-flex items-center gap-2', centered && 'justify-center')}>
            <span className="h-px w-7 bg-primary/60" />
            <p className={cn('text-[11px] font-bold uppercase tracking-[0.24em]', inverted ? 'text-emerald-200' : 'text-primary')}>
              {eyebrow}
            </p>
            {centered && <span className="h-px w-7 bg-primary/60" />}
          </div>
        )}
        <h2
          className={cn(
            'text-balance text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.75rem]',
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
