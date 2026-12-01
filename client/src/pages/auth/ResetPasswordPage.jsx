import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from '@/lib/toast.jsx';
import { ArrowRight, Lock, Loader2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Form } from '@/components/ui/form.jsx';
import { PasswordField } from '@/components/forms/PasswordField.jsx';
import { PasswordStrength } from '@/components/auth/PasswordStrength.jsx';
import { AuthShell } from '@/components/layout/AuthShell.jsx';
import { useResetPasswordMutation } from '@/features/auth/authApi.js';
import { createResetPasswordSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [reset, { isLoading }] = useResetPasswordMutation();
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);

  const form = useForm({
    resolver: useZodResolver(createResetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const password = form.watch('password') || '';
  const confirm = form.watch('confirmPassword') || '';

  const onSubmit = async (values) => {
    try {
      await reset({ token, password: values.password }).unwrap();
      toast.success(t('Password updated. Please sign in with your new password.'));
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <AuthShell eyebrow={t('Account recovery')} showVisual={false} showLogo={false}>
      {/* The card's entrance is the page's one animation */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-border/60 bg-card p-7 shadow-[0_40px_80px_-50px_rgba(6,78,59,0.45)] sm:p-10"
      >
        <header>
          <h1 className="text-balance text-3xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-4xl">{t('Choose a new password')}</h1>
          <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">{t('Use at least 8 characters with a letter and a number.')}</p>
        </header>

        {!token && (
          <div role="alert" className="mt-8 flex items-start gap-3.5 rounded-2xl border border-destructive/30 border-l-4 border-l-destructive bg-destructive/5 p-5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-destructive">{t('Missing reset token')}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t('Open the link from your reset email, or request a new one.')}</p>
              <Link to="/forgot-password" className="focus-ring mt-3 inline-block rounded text-sm font-semibold text-primary underline-offset-4 hover:underline">{t('Request a new link')}</Link>
            </div>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-9 space-y-5">
            <PasswordField
              control={form.control}
              name="password"
              label={t('New password')}
              placeholder={t('At least 8 characters with a letter and number')}
              icon={Lock}
              autoComplete="new-password"
              required
              showPassword={showPassword}
              onToggle={() => setShowPassword(!showPassword)}
            />
            <PasswordField
              control={form.control}
              name="confirmPassword"
              label={t('Confirm new password')}
              placeholder={t('Repeat your new password')}
              icon={Lock}
              autoComplete="new-password"
              required
              showPassword={showConfirm}
              onToggle={() => setShowConfirm(!showConfirm)}
            />
            {password && <PasswordStrength password={password} confirm={confirm} />}

            <Button
              type="submit"
              size="lg"
              className="group mt-2 h-14 w-full justify-between rounded-full py-0 pl-7 pr-2 text-[15px] font-semibold"
              disabled={isLoading || !token}
            >
              {isLoading ? t('Updating password…') : t('Update password')}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowRight className="h-4 w-4" aria-hidden />}
              </span>
            </Button>
          </form>
        </Form>

        <p className="mt-8 border-t border-border/60 pt-6 text-center text-sm text-muted-foreground">
          {t('Back to')}{' '}
          <Link to="/login" className="focus-ring rounded font-semibold text-primary underline-offset-4 hover:underline">{t('Sign in')}</Link>
        </p>
      </motion.div>

      <p className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden /> {t('Reset links are single-use and expire automatically.')}
      </p>
    </AuthShell>
  );
}