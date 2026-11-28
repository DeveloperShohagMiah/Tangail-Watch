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
  className,
  style,
  id,
}) {
  return (
    <Select value={value || ALL_VALUE} onValueChange={(next) => onValueChange(next === ALL_VALUE ? '' : next)}>
      <SelectTrigger id={id} aria-label={ariaLabel} className={cn('h-10', className)} style={style}>
        <SelectValue placeholder={placeholder} />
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
}
