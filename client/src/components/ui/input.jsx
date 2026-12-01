import * as React from 'react';
import { cn } from '@/lib/utils.js';

const Input = React.forwardRef(({ className, type, ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      'flex h-12 w-full rounded-xl border border-input bg-card/80 px-3.5 py-2 text-sm shadow-sm transition-all duration-300 placeholder:text-muted-foreground/70 hover:border-primary/30 focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/15',
      className,
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export { Input };
