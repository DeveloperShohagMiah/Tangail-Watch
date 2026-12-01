import * as React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { cn } from '@/lib/utils.js';

// Radix reserves the empty string for "no value", so filters use a sentinel for "All".
const ALL_VALUE = '__all__';

/**
 * Reusable filter dropdown built on the premium Radix Select primitive.
 * `value`/`onValueChange` stay in the app's existing '' = no-filter convention.
 */
export default function FilterSelect({
  value = '',
  onValueChange,
  options = [],
  placeholder,
  ariaLabel,
  label,
  icon: Icon,
  className,
  style,
  id,
}) {
  const select = (
    <Select value={value || ALL_VALUE} onValueChange={(next) => onValueChange(next === ALL_VALUE ? '' : next)}>
      <SelectTrigger id={id} aria-label={ariaLabel} className={cn('h-10 w-full', className)} style={style}>
        <span className="flex h-full min-w-0 flex-1 items-center gap-2 overflow-hidden">
          <span className="grid h-4 w-4 shrink-0 place-items-center text-muted-foreground" aria-hidden>
            {Icon && <Icon className="h-4 w-4" />}
          </span>
          <span className="min-w-0 flex-1 truncate text-left">
            <SelectValue placeholder={placeholder} />
          </span>
        </span>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value || ALL_VALUE}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  if (!label) return select;

  return (
    <div className="space-y-2">
      <label className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground" htmlFor={id}>
        {label}
      </label>
      {select}
    </div>
  );
}
