import * as React from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from '@/lib/toast.jsx';
import { ArrowLeft, ArrowRight, Mail, Loader2, ShieldCheck, Info, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Form } from '@/components/ui/form.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { AuthShell } from '@/components/layout/AuthShell.jsx';
import { AuthStepper } from '@/components/auth/AuthStepper.jsx';
import { useForgotPasswordMutation } from '@/features/auth/authApi.js';
import { createForgotPasswordSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [forgot, { isLoading }] = useForgotPasswordMutation();
  const [sent, setSent] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState('');
  const form = useForm({
    resolver: useZodResolver(createForgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async ({ email }) => {
    try {
      const result = await forgot(email).unwrap();
      setSent(true);
      if (result.data?.devResetUrl) setPreviewUrl(result.data.devResetUrl);
      toast.success(t('If an account exists, a reset link has been sent.'));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <AuthShell eyebrow={t('Account recovery')} showVisual={false} showLogo={false}>
      <AuthStepper active="login" />

      {/* The card's entrance is the page's one animation */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-border/60 bg-card p-7 shadow-[0_40px_80px_-50px_rgba(6,78,59,0.45)] sm:p-10"
      >
        <header>
          <h1 className="text-balance text-3xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-4xl">{t('Reset your password')}</h1>
          <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t('Enter your email and we will send you a secure link to choose a new password.')}
          </p>
        </header>

        {sent ? (
          <div className="mt-9 space-y-6">
            <div role="status" className="rounded-2xl border border-success/30 border-l-4 border-l-success bg-success/5 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-success"><CheckCircle2 className="h-4 w-4" aria-hidden />{t('Check your inbox')}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t('If an account exists for that email, a reset link is on its way. The link expires in 30 minutes.')}</p>
              {previewUrl && (
                <a href={previewUrl} className="focus-ring mt-4 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-primary underline-offset-4 hover:underline">
                  {t('Open development reset link')} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
            </div>
            <Button asChild variant="outline" size="lg" className="h-14 w-full rounded-full text-[15px]">
              <Link to="/login"><ArrowLeft className="h-4 w-4" aria-hidden /> {t('Back to sign in')}</Link>
            </Button>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-9 space-y-6">
              <FormInput
                control={form.control}
                name="email"
                label={t('Email address')}
                placeholder={t('you@example.com')}
                type="email"
                icon={Mail}
                required
                autoComplete="email"
              />
              <Button
                type="submit"
                size="lg"
                className="group h-14 w-full justify-between rounded-full py-0 pl-7 pr-2 text-[15px] font-semibold"
                disabled={isLoading}
              >
                {isLoading ? t('Sending link…') : t('Send reset link')}
                <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none">
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowRight className="h-4 w-4" aria-hidden />}
                </span>
              </Button>
            </form>
          </Form>
        )}

        <p className="mt-8 border-t border-border/60 pt-6 text-center text-sm text-muted-foreground">
          {t('Remembered your password?')}{' '}
          <Link to="/login" className="focus-ring rounded font-semibold text-primary underline-offset-4 hover:underline">{t('Sign in')}</Link>
        </p>
      </motion.div>

      <p className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        {sent ? <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden /> : <Info className="h-3.5 w-3.5 text-primary" aria-hidden />}
        {t('Reset links are single-use and expire automatically.')}
      </p>
    </AuthShell>
  );
}