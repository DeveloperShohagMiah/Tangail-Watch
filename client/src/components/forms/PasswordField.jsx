import { Eye, EyeOff } from 'lucide-react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form.jsx';
import { Input } from '@/components/ui/input.jsx';
import { cn } from '@/lib/utils.js';

import { t } from '@/utils/localization.js';
import { useLanguage } from '@/hooks/useLanguage.js';
/**
 * Password input with a full-height, vertically centred visibility toggle.
 * Using a wrapper with `inset-y-0` keeps the button aligned with the input at
 * every height and zoom level instead of relying on a fixed pixel offset.
 */
export function PasswordField({
  control,
  name = 'password',
  label = t("Password"),
  placeholder = t("Enter your password"),
  autoComplete = 'current-password',
  required = false,
  showPassword,
  onToggle,
  description,
  icon: Icon,
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label}
            {required && <span className="ml-0.5 text-destructive">*</span>}
          </FormLabel>
          <div className="relative">
            {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />}
            <FormControl>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder={placeholder}
                autoComplete={autoComplete}
                className={cn('pr-11', Icon && 'pl-10')}
                {...field}
                value={field.value ?? ''}
              />
            </FormControl>
            <button
              type="button"
              onClick={onToggle}
              aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
