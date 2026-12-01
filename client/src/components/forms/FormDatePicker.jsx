import { format } from 'date-fns';
import { bn, enUS } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Calendar } from '@/components/ui/calendar.jsx';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover.jsx';
import { cn } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

export function FormDatePicker({ control, name, label, description, maxDate = new Date(), required }) {
  const { language, t } = useLanguage();
  const locale = language === 'bn' ? bn : enUS;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel>{label}{required && <span className="ml-0.5 text-destructive">*</span>}</FormLabel>}
          <Popover>
            <PopoverTrigger asChild>
              <FormControl>
                <Button variant="outline" className={cn('h-12 w-full justify-start rounded-xl px-3.5 text-left text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)]', !field.value && 'font-normal text-muted-foreground')}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {field.value ? format(new Date(field.value), 'PPP', { locale }) : t('Pick a date')}
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                locale={locale}
                selected={field.value ? new Date(field.value) : undefined}
                onSelect={field.onChange}
                disabled={{ after: maxDate }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
