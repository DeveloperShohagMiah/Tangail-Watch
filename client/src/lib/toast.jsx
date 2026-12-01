import { toast as hotToast } from 'react-hot-toast';

/**
 * Drop-in replacement for the previous Sonner toast API so call sites stay unchanged:
 * toast.success(...), toast.error(...), toast(...)
 */
const normalize = (message) => (message instanceof Error ? message.message : String(message ?? ''));

const toneClass = {
  success: 'bg-emerald-500',
  error: 'bg-destructive',
  info: 'bg-primary',
};

const show = (message, options = {}, variant = 'info') => {
  const text = normalize(message);
  const tone = toneClass[variant] || toneClass.info;
  const glyph = variant === 'success' ? '✓' : variant === 'error' ? '!' : 'i';

  return hotToast.custom(
    () => (
      <div className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/95 px-4 py-3 text-left text-sm font-semibold text-foreground shadow-[0_18px_45px_-20px_rgba(16,65,48,0.45)] backdrop-blur-xl">
        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-black text-white ${tone}`} aria-hidden>
          {glyph}
        </span>
        <span>{text}</span>
      </div>
    ),
    {
      duration: options.duration ?? 4000,
      position: options.position ?? 'top-center',
      id: options.id,
      ariaProps: { role: 'status', 'aria-live': 'polite' },
    },
  );
};

export const toast = Object.assign(
  (message, options) => show(message, options, 'info'),
  {
    success: (message, options) => show(message, options, 'success'),
    error: (message, options) => show(message, options, 'error'),
    info: (message, options) => show(message, options, 'info'),
    warning: (message, options) => show(message, options, 'error'),
    message: (message, options) => show(message, options, 'info'),
    loading: (message, options) =>
      hotToast.loading(normalize(message), { ...options, position: options?.position ?? 'top-center' }),
    dismiss: (id) => hotToast.dismiss(id),
    promise: (promise, messages, options) =>
      hotToast.promise(promise, messages, { ...options, position: options?.position ?? 'top-center' }),
    custom: hotToast.custom,
  },
);

export default toast;
