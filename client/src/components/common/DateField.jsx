import * as React from 'react';
import { format as formatDay } from 'date-fns';
import { bn, enUS } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover.jsx';
import { Calendar } from '@/components/ui/calendar.jsx';
import { cn } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

function parseValue(value) {
  if (!value) return undefined;
  const [year, month, day] = String(value).split('-').map(Number);
  if (!year || !month || !day) return undefined;
  return new Date(year, month - 1, day);
}

/** Localized date picker that stores values as YYYY-MM-DD strings. */
export default function DateField({ id, value = '', onChange, className }) {
  const { language, t, formatDate } = useLanguage();
  const [open, setOpen] = React.useState(false);
  const selected = parseValue(value);
  const locale = language === 'bn' ? bn : enUS;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          className={cn(
            'flex h-10 w-full min-w-0 items-center justify-between gap-1.5 rounded-xl border border-border/70 bg-card/80 px-2.5 text-left text-xs font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none transition-all duration-200 sm:text-sm sm:px-3.5',
            'hover:border-primary/40 hover:bg-card',
            'focus:border-primary/50 focus:ring-2 focus:ring-primary/15',
            !selected && 'font-normal text-muted-foreground',
            className,
          )}
        >
          <span className="min-w-0 flex-1 truncate whitespace-nowrap">{selected ? formatDate(selected) : t('dd/mm/yyyy')}</span>
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0" sideOffset={6}>
        <Calendar
          mode="single"
          locale={locale}
          selected={selected}
          defaultMonth={selected}
          onSelect={(date) => {
            onChange(date ? formatDay(date, 'yyyy-MM-dd') : '');
            setOpen(false);
          }}
          initialFocus
        />
        {value && (
          <div className="border-t border-border/60 p-1.5 text-center">
            <button
              type="button"
              className="rounded-md px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
              onClick={() => { onChange(''); setOpen(false); }}
            >
              {t('Clear date')}
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
