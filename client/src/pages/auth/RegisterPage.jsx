import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowRight, UserPlus, Loader2, KeyRound, ShieldCheck, Info } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Form } from '@/components/ui/form.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { PasswordField } from '@/components/forms/PasswordField.jsx';
import { FormSelect } from '@/components/forms/FormSelect.jsx';
import { FormCheckbox } from '@/components/forms/FormCheckbox.jsx';
import { AuthShell } from '@/components/layout/AuthShell.jsx';
import { PasswordStrength } from '@/components/auth/PasswordStrength.jsx';
import { useRegisterMutation } from '@/features/auth/authApi.js';
import { createRegisterSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { UPZILAS } from '@/lib/constants.js';
import { errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';

export default function RegisterPage() {
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [register, { isLoading }] = useRegisterMutation();
  const navigate = useNavigate();
  const form = useForm({
    resolver: useZodResolver(createRegisterSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', locality: '', upazila: '', acceptTerms: false },
  });

  const passwordValue = form.watch('password') || '';
  const confirmValue = form.watch('confirmPassword') || '';

  const onSubmit = async (values) => {
    const { acceptTerms, ...payload } = values;
    try {
      const result = await register(payload).unwrap();
      toast.success(`Welcome to Tangail Watch, ${result.data.user.name.split(' ')[0]}`);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <AuthShell eyebrow={t('Join the community')}>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass relative overflow-hidden rounded-3xl p-7 shadow-xl sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />

        <div className="relative flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground shadow-lg">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t('Create your account')}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t('Join your neighbours in making Tangail a better place.')}</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="relative mt-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormInput control={form.control} name="name" label={t('Full name')} placeholder={t('Your name')} required autoComplete="name" />
              <FormInput control={form.control} name="email" label={t('Email address')} placeholder={t('you@example.com')} type="email" required autoComplete="email" />
            </div>

            <div className="space-y-3">
              <PasswordField
                control={form.control}
                name="password"
                label={t('Password')}
                placeholder={t('At least 8 characters with a letter and number')}
                autoComplete="new-password"
                required
                showPassword={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />
              <PasswordField
                control={form.control}
                name="confirmPassword"
                label={t('Confirm password')}
                placeholder={t('Repeat your password')}
                autoComplete="new-password"
                required
                showPassword={showConfirm}
                onToggle={() => setShowConfirm(!showConfirm)}
              />
              {passwordValue && <PasswordStrength password={passwordValue} confirm={confirmValue} />}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormSelect control={form.control} name="upazila" label={t('Upazila (optional)')} placeholder={t('Select upazila')} options={UPZILAS.map((value) => ({ value, label: value }))} />
              <FormInput control={form.control} name="locality" label={t('Locality (optional)')} placeholder={t('Neighbourhood or landmark')} />
            </div>

            <FormCheckbox
              control={form.control}
              name="acceptTerms"
              label={t('I agree to the community guidelines and terms')}
              description={t('Reports stay private until a moderator approves them.')}
            />

            <Button type="submit" className="h-12 w-full rounded-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              {isLoading ? t('Creating account…') : t('Create account')}
              {!isLoading && <ArrowRight className="ml-auto h-4 w-4 transition-transform group-hover:translate-x-1" />}
            </Button>
          </form>
        </Form>

        <div className="my-6 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <p className="relative text-center text-sm text-muted-foreground">
          {t('Already have an account?')}{' '}
          <Link to="/login" className="font-bold text-primary hover:underline">{t('Sign in')}</Link>
        </p>
      </motion.div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> {t('Moderated submissions')}</span>
        <span className="inline-flex items-center gap-1.5"><KeyRound className="h-3.5 w-3.5 text-primary" /> {t('Hashed passwords')}</span>
        <span className="inline-flex items-center gap-1.5"><Info className="h-3.5 w-3.5 text-primary" /> {t('No personal details shared')}</span>
      </div>
    </AuthShell>
  );
}
