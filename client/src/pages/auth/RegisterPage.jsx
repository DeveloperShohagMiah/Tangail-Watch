import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from '@/lib/toast.jsx';
import { ArrowRight, Loader2, KeyRound, ShieldCheck, Info, User, Mail, Lock, MapPin } from 'lucide-react';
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
import { AuthStepper } from '@/components/auth/AuthStepper.jsx';

// A plain heading that names each group of fields; the rule above it does the separating.
function FormSection({ title, first = false, children }) {
  return (
    <section className={first ? 'space-y-5' : 'space-y-5 border-t border-border/60 pt-7'}>
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export default function RegisterPage() {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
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
      toast.success(`${t('Welcome to Tangail Watch,')} ${result.data.user.name.split(' ')[0]}`);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <AuthShell eyebrow={t('Join the community')} showVisual={false} showLogo={false}>
      <AuthStepper active="register" />

      {/* The card's entrance is the page's one animation */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-border/60 bg-card p-7 shadow-[0_40px_80px_-50px_rgba(6,78,59,0.45)] sm:p-10"
      >
        <header>
          <h1 className="text-balance text-3xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-4xl">{t('Create your account')}</h1>
          <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">{t('Join your neighbours in making Tangail a better place.')}</p>
        </header>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-9 space-y-7">
            <FormSection title={t('Account details')} first>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormInput control={form.control} name="name" label={t('Full name')} placeholder={t('Your name')} icon={User} required autoComplete="name" />
                <FormInput control={form.control} name="email" label={t('Email address')} placeholder={t('you@example.com')} type="email" icon={Mail} required autoComplete="email" />
              </div>

              <div className="space-y-4">
                <PasswordField
                  control={form.control}
                  name="password"
                  label={t('Password')}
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
                  label={t('Confirm password')}
                  placeholder={t('Repeat your password')}
                  icon={Lock}
                  autoComplete="new-password"
                  required
                  showPassword={showConfirm}
                  onToggle={() => setShowConfirm(!showConfirm)}
                />
                {passwordValue && <PasswordStrength password={passwordValue} confirm={confirmValue} />}
              </div>
            </FormSection>

            <FormSection title={t('Optional details')}>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormSelect control={form.control} name="upazila" label={t('Upazila (optional)')} placeholder={t('Select upazila')} options={UPZILAS.map((value) => ({ value, label: t(value) }))} />
                <FormInput control={form.control} name="locality" label={t('Locality (optional)')} placeholder={t('Neighbourhood or landmark')} icon={MapPin} />
              </div>
            </FormSection>

            <FormSection title={t('Community & safety')}>
              <FormCheckbox
                control={form.control}
                name="acceptTerms"
                label={t('I agree to the community guidelines and terms')}
                description={t('Reports stay private until a moderator approves them.')}
              />
            </FormSection>

            <Button
              type="submit"
              size="lg"
              className="group h-14 w-full justify-between rounded-full py-0 pl-7 pr-2 text-[15px] font-semibold"
              disabled={isLoading}
            >
              {isLoading ? t('Creating account…') : t('Create account')}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowRight className="h-4 w-4" aria-hidden />}
              </span>
            </Button>
          </form>
        </Form>

        <p className="mt-8 border-t border-border/60 pt-6 text-center text-sm text-muted-foreground">
          {t('Already have an account?')}{' '}
          <Link to="/login" className="focus-ring rounded font-semibold text-primary underline-offset-4 hover:underline">{t('Sign in')}</Link>
        </p>
      </motion.div>

      <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        {[
          { icon: ShieldCheck, label: t('Moderated submissions') },
          { icon: KeyRound, label: t('Hashed passwords') },
          { icon: Info, label: t('No personal details shared') },
        ].map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <item.icon className="h-3.5 w-3.5 text-primary" aria-hidden /> {item.label}
          </li>
        ))}
      </ul>
    </AuthShell>
  );
}