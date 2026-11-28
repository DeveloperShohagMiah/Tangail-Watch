import * as React from 'react';
import { ImagePlus, X } from 'lucide-react';
import { Controller, useFormContext } from 'react-hook-form';
import { Label } from '@/components/ui/label.jsx';
import { Button } from '@/components/ui/button.jsx';
import { cn } from '@/lib/utils.js';
import { MAX_IMAGES } from '@/lib/constants.js';

import { t } from '@/utils/localization.js';
import { useLanguage } from '@/hooks/useLanguage.js';
function ImagePreview({ file, onRemove }) {
  const { t } = useLanguage();
  const [url, setUrl] = React.useState('');
  React.useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <div className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
      <img src={url} alt={file.name} className="h-full w-full object-cover" />
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="absolute right-1.5 top-1.5 rounded-full bg-destructive p-1 text-white shadow-sm transition-opacity hover:opacity-90"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/60 to-transparent px-2 py-1 text-[10px] text-white">
        {file.name}
      </span>
    </div>
  );
}

export function FormImageUpload({ name = 'images', label = t("Photos"), description, max = MAX_IMAGES }) {
  const { control, formState: { errors } } = useFormContext();
  const inputRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  const error = errors[name];

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const files = field.value || [];
        const addFiles = (selected) => {
          const next = [...files, ...Array.from(selected || [])].slice(0, max);
          field.onChange(next);
        };

        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Label>{label}</Label>
              <span className="text-xs text-muted-foreground">{files.length}/{max} photos</span>
            </div>
            <div
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                addFiles(event.dataTransfer.files);
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-6 text-center transition-colors',
                dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/30',
                error && 'border-destructive',
              )}
            >
              <div className="rounded-full bg-primary/10 p-2.5 text-primary">
                <ImagePlus className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium">{t("Drop photos here or choose files")}</p>
              <p className="text-xs text-muted-foreground">JPG, PNG or WebP · up to 5 MB each · max {max} photos</p>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(event) => {
                  addFiles(event.target.files);
                  event.target.value = '';
                }}
              />
              <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={files.length >= max}>{t("Choose photos")}</Button>
            </div>
            {error && <p className="text-xs font-medium text-destructive">{error.message || 'Please check your photos'}</p>}
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
            {files.length > 0 && (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {files.map((file, index) => (
                  <ImagePreview key={`${file.name}-${index}`} file={file} onRemove={() => field.onChange(files.filter((_, i) => i !== index))} />
                ))}
              </div>
            )}
          </div>
        );
      }}
    />
  );
}
