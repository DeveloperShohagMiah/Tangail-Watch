import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from '@/lib/toast.jsx';
import { ArrowRight, Loader2, ShieldCheck, UserRound, Info, Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Form } from '@/components/ui/form.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { PasswordField } from '@/components/forms/PasswordField.jsx';
import { FormCheckbox } from '@/components/forms/FormCheckbox.jsx';
import { AuthShell } from '@/components/layout/AuthShell.jsx';
import { useLoginMutation } from '@/features/auth/authApi.js';
import { createLoginSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { errorMessage } from '@/lib/utils.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { AuthStepper } from '@/components/auth/AuthStepper.jsx';

const demoAccounts = [
  { role: 'Citizen', email: 'citizen@tangailwatch.local', password: 'Citizen@12345', icon: UserRound },
  { role: 'Admin', email: 'admin@tangailwatch.local', password: 'Admin@12345', icon: ShieldCheck },
];

export default function LoginPage() {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [showPassword, setShowPassword] = React.useState(false);
  const [login, { isLoading }] = useLoginMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm({ resolver: useZodResolver(createLoginSchema), defaultValues: { email: '', password: '', rememberMe: false } });

  const onSubmit = async (values) => {
    try {
      const result = await login(values).unwrap();
      const role = result.data.user.role;
      const destination = location.state?.from || (['admin', 'moderator'].includes(role) ? '/admin' : '/dashboard');
      toast.success(`${t('Welcome back,')} ${result.data.user.name.split(' ')[0]}`);
      navigate(destination, { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const fillDemo = (account) => {
    form.setValue('email', account.email, { shouldValidate: true });
    form.setValue('password', account.password, { shouldValidate: true });
    toast.success(`${t(account.role)} ${t('demo details filled')}`);
  };

  return (
    <AuthShell eyebrow={t('Citizen portal')} showVisual={false} showLogo={false}>
      <AuthStepper active="login" />

      {/* The card's entrance is the page's one animation */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-border/60 bg-card p-7 shadow-[0_40px_80px_-50px_rgba(6,78,59,0.45)] sm:p-10"
      >
        <header>
          <h1 className="text-balance text-3xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-4xl">{t('Welcome back')}</h1>
          <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">{t('Sign in to track reports and manage your profile.')}</p>
        </header>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-9 space-y-5">
            <FormInput control={form.control} name="email" label={t('Email address')} placeholder={t('you@example.com')} type="email" icon={Mail} required autoComplete="email" />

            <div className="space-y-3">
              <PasswordField
                control={form.control}
                label={t('Password')}
                placeholder={t('Enter your password')}
                icon={Lock}
                autoComplete="current-password"
                required
                showPassword={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />
              <div className="flex items-center justify-between gap-3 border-none">
                <FormCheckbox control={form.control} name="rememberMe" label={t('Keep me signed in')} />
                <Link to="/forgot-password" className="focus-ring rounded text-xs font-semibold text-primary underline-offset-4 hover:underline">
                  {t('Forgot password?')}
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="group mt-2 h-14 w-full justify-between rounded-full py-0 pl-7 pr-2 text-[15px] font-semibold"
              disabled={isLoading}
            >
              {isLoading ? t('Signing in…') : t('Sign in')}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15 transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowRight className="h-4 w-4" aria-hidden />}
              </span>
            </Button>
          </form>
        </Form>

        {import.meta.env.DEV && (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-4">
            <p className="text-sm font-semibold tracking-tight">{t('Quick demo access')}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => fillDemo(account)}
                  className="group focus-ring inline-flex items-center gap-2.5 rounded-xl border border-border/70 px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-primary/40 hover:bg-primary/[0.04] motion-reduce:transition-none"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <account.icon className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  {t(account.role)}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-8 border-t border-border/60 pt-6 text-center text-sm text-muted-foreground">
          {t('New to Tangail Watch?')}{' '}
          <Link to="/register" className="focus-ring rounded font-semibold text-primary underline-offset-4 hover:underline">{t('Create an account')}</Link>
        </p>
      </motion.div>

      <p className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Info className="h-3.5 w-3.5 text-primary" aria-hidden /> {t('Your session is protected by HTTP-only cookies.')}
      </p>
    </AuthShell>
  );
}