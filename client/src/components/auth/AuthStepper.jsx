import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

export function AuthStepper({ active }) {
  const { t } = useLanguage();
  const steps = [
    { id: 'login', label: t('Sign in'), to: '/login' },
    { id: 'register', label: t('Create account'), to: '/register' },
  ];

  return (
    <div className="glass mb-5 flex w-fit items-center gap-1 rounded-full border border-border/60 p-1 shadow-sm">
      {steps.map((step, index) => {
        const isActive = active === step.id;
        return (
          <div key={step.id} className="flex items-center gap-1">
            {index > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground/50" aria-hidden="true" />}
            {isActive ? (
              <span className={cn('relative rounded-full bg-gradient-to-br from-primary to-emerald-700 px-4 py-1.5 text-xs font-bold text-primary-foreground shadow-sm')}>
                {step.label}
              </span>
            ) : (
              <Link
                to={step.to}
                className="rounded-full px-4 py-1.5 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {step.label}
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}
