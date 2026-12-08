import { Languages, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils.js';

/**
 * Dashboard entry for translation controls.
 * Devanagari-safe: the text column can shrink and its labels truncate instead
 * of clipping the card, which was the bug in the original design.
 */
export default function TranslateAdminCard({
  title = 'ट्रान्सलेट',
  badge = 'एडमिन कन्ट्रोल',
  onClick,
  className,
}) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button', onClick } : {})}
      className={cn(
        'group flex w-full items-center gap-3.5 rounded-2xl border border-border/70 bg-card/90 p-4 text-left shadow-sm',
        'transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[0_8px_18px_-10px_rgba(5,110,75,0.8)] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
        <Languages className="h-5 w-5" aria-hidden="true" />
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="block truncate text-base font-bold leading-snug tracking-tight text-foreground" title={title}>
          {title}
        </span>
        <span className="inline-flex max-w-full items-center gap-1.5 self-start rounded-full border border-primary/20 bg-primary/[0.08] px-2.5 py-1 text-[11px] font-semibold leading-none text-primary">
          <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{badge}</span>
        </span>
      </span>
    </Tag>
  );
}
