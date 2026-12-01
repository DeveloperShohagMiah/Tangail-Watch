import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { cn } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

function buildPages(page, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);

  const shown = new Set([1, totalPages, page - 1, page, page + 1]);
  const pages = [...shown].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
  const result = [];
  pages.forEach((value, index) => {
    if (index > 0 && value - pages[index - 1] > 1) result.push(`gap-${value}`);
    result.push(value);
  });
  return result;
}

export function PaginationControls({ meta, onPageChange }) {
  const { t } = useLanguage();
  if (!meta || meta.total === 0) return null;

  const { page, totalPages, total, limit } = meta;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="glass mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border/60 px-5 py-4 shadow-[0_10px_30px_-20px_rgba(16,65,48,0.35)] sm:flex-row">
      <p className="text-sm text-muted-foreground">
        {t('Showing')} <span className="font-bold text-foreground">{start}–{end}</span> {t('of')}{' '}
        <span className="font-bold text-foreground">{total}</span>
      </p>

      <nav className="flex items-center gap-1.5" aria-label={t('Pagination')}>
        <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl" disabled={!meta.hasPrev} onClick={() => onPageChange(page - 1)} aria-label={t('Previous')}>
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {buildPages(page, totalPages).map((item) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              onClick={() => item !== page && onPageChange(item)}
              aria-current={item === page ? 'page' : undefined}
              className={cn(
                'grid h-10 min-w-10 place-items-center rounded-xl px-2 text-sm font-extrabold transition-all duration-300',
                item === page
                  ? 'bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground shadow-[0_6px_16px_-8px_rgba(5,110,75,0.8)]'
                  : 'text-muted-foreground hover:bg-primary/10 hover:text-primary',
              )}
            >
              {item}
            </button>
          ) : (
            <span key={item} className="px-1 text-sm text-muted-foreground">…</span>
          ),
        )}

        <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl" disabled={!meta.hasNext} onClick={() => onPageChange(page + 1)} aria-label={t('Next')}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </nav>
    </div>
  );
}
