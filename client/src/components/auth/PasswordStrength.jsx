import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

export function PasswordStrength({ password = '', confirm = '' }) {
  const { t } = useLanguage();
  const rules = [
    { label: t('8+ characters'), ok: password.length >= 8 },
    { label: t('A letter'), ok: /[A-Za-z]/.test(password) },
    { label: t('A number'), ok: /\d/.test(password) },
  ];
  const score = rules.filter((rule) => rule.ok).length;
  const matched = Boolean(password) && password === confirm;

  const tone = score === 3 ? 'bg-emerald-500' : score === 2 ? 'bg-amber-500' : 'bg-rose-500';
  const label = score === 3 ? t('Strong') : score === 2 ? t('Getting there') : t('Weak');

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="overflow-hidden"
    >
      <div className="space-y-2.5 rounded-md border border-border/70 bg-muted/40 p-3.5">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-muted-foreground">{t('Password strength')}</span>
          <span className={cn(score === 3 ? 'text-emerald-600' : score === 2 ? 'text-amber-600' : 'text-rose-500')}>{label}</span>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map((index) => (
            <span key={index} className={cn('h-1.5 flex-1 rounded-full transition-colors duration-300', index < score ? tone : 'bg-border')} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-1.5 pt-0.5">
          {rules.map((rule) => (
            <span key={rule.label} className={cn('inline-flex items-center gap-1 text-[10px] font-semibold', rule.ok ? 'text-emerald-600' : 'text-muted-foreground')}>
              {rule.ok ? <Check className="h-3 w-3 shrink-0" /> : <X className="h-3 w-3 shrink-0 opacity-60" />}
              {rule.label}
            </span>
          ))}
        </div>
        {confirm && (
          <p className={cn('inline-flex items-center gap-1.5 text-[11px] font-semibold', matched ? 'text-emerald-600' : 'text-rose-500')}>
            {matched ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            {matched ? t('Passwords match') : t('Passwords do not match')}
          </p>
        )}
      </div>
    </motion.div>
  );
}
