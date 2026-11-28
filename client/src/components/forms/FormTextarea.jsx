import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form.jsx';
import { Textarea } from '@/components/ui/textarea.jsx';

export function FormTextarea({ control, name, label, placeholder, description, rows = 5, required, ...props }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel>{label}{required && <span className="ml-0.5 text-destructive">*</span>}</FormLabel>}
          <FormControl>
            <Textarea rows={rows} placeholder={placeholder} {...field} value={field.value ?? ''} {...props} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
