import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form.jsx';
import { Input } from '@/components/ui/input.jsx';

export function FormInput({ control, name, label, placeholder, description, type = 'text', required, ...inputProps }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel>{label}{required && <span className="ml-0.5 text-destructive">*</span>}</FormLabel>}
          <FormControl>
            <Input type={type} placeholder={placeholder} {...field} value={field.value ?? ''} {...inputProps} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
