import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { cn } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import { t } from '@/utils/localization.js';
export function Logo({ compact = false, className, light = false, badge = null }) {
  const { t } = useLanguage();
  return (
    <Link to="/" className={cn('group inline-flex items-center gap-3', className)} aria-label={t("Tangail Watch home")}>
      <span
        className={cn(
          'relative grid h-10 w-10 shrink-0 place-items-center rounded-md bg-gradient-to-br from-primary via-emerald-600 to-teal-700 text-primary-foreground shadow-[0_10px_22px_-10px_rgba(5,110,75,0.85)] transition-all duration-500 group-hover:-rotate-6 group-hover:scale-105',
          light && 'from-white/25 to-white/10 text-white shadow-none ring-1 ring-white/30',
        )}
      >
        <span className="pointer-events-none absolute inset-0 rounded-md bg-white/25 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <Eye className="relative h-[19px] w-[19px]" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('text-[15px] font-extrabold tracking-tight', light ? 'text-white' : 'text-foreground')}>{t("Tangail")}<span className="text-primary">{t("Watch")}</span>
        </span>
        {badge ? (
          <span className="mt-2 flex">{badge}</span>
        ) : (
          !compact && (
            <span className={cn('mt-1.5 text-[9px] font-bold uppercase tracking-[0.2em]', light ? 'text-white/70' : 'text-muted-foreground')}>{t("Community civic platform")}</span>
          )
        )}
      </span>
    </Link>
  );
}
