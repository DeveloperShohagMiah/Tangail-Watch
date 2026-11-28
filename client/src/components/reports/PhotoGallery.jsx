import { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog.jsx';
import { cn } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
export function PhotoGallery({ images = [], className }) {
  const { t } = useLanguage();
  const [active, setActive] = useState(null);
  if (!images.length) return null;

  return (
    <>
      <div className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3', className)}>
        {images.map((image, index) => (
          <button
            key={image.url || index}
            type="button"
            onClick={() => setActive(index)}
            className="group relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted"
          >
            <img src={image.url} alt={image.caption || `Report photo ${index + 1}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
          </button>
        ))}
      </div>
      <Dialog open={active !== null} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent className="max-w-3xl p-3">
          <DialogTitle className="sr-only">{t("Report photo")}</DialogTitle>
          {active !== null && (
            <div className="space-y-3">
              <img src={images[active].url} alt={images[active].caption || t("Report photo")} className="max-h-[70vh] w-full rounded-lg object-contain" />
              {images[active].caption && <p className="px-2 pb-1 text-sm text-muted-foreground">{images[active].caption}</p>}
              <div className="flex justify-center gap-2">
                {images.map((image, index) => (
                  <button
                    key={image.url || index}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`View photo ${index + 1}`}
                    className={cn('h-14 w-14 overflow-hidden rounded-md border-2', active === index ? 'border-primary' : 'border-transparent')}
                  >
                    <img src={image.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
