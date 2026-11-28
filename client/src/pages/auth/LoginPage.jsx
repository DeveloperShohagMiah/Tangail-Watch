import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowRight, LogIn, Loader2, ShieldCheck, UserRound, Sparkles, KeyRound, Info } from 'lucide-react';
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

const demoAccounts = [
  { role: 'Citizen', email: 'citizen@tangailwatch.local', password: 'Citizen@12345', icon: UserRound },
  { role: 'Admin', email: 'admin@tangailwatch.local', password: 'Admin@12345', icon: ShieldCheck },
];

export default function LoginPage() {
  const { t } = useLanguage();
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
      toast.success(`Welcome back, ${result.data.user.name.split(' ')[0]}`);
      navigate(destination, { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const fillDemo = (account) => {
    form.setValue('email', account.email, { shouldValidate: true });
    form.setValue('password', account.password, { shouldValidate: true });
    toast.success(`${account.role} demo details filled`);
  };

  return (
    <AuthShell eyebrow={t('Citizen portal')}>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass relative overflow-hidden rounded-3xl p-7 shadow-xl sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />

        <div className="relative flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground shadow-lg">
            <LogIn className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t('Welcome back')}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t('Sign in to track reports and manage your profile.')}</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="relative mt-7 space-y-5">
            <FormInput control={form.control} name="email" label={t('Email address')} placeholder={t('you@example.com')} type="email" required autoComplete="email" />

            <div className="space-y-2">
              <PasswordField
                control={form.control}
                label={t('Password')}
                placeholder={t('Enter your password')}
                autoComplete="current-password"
                required
                showPassword={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />
              <div className="flex items-center justify-between gap-3">
                <FormCheckbox control={form.control} name="rememberMe" label={t('Keep me signed in')} />
                <button
                  type="button"
                  onClick={() => toast.info(t('Password reset is not available in this demo. Please contact your administrator.'))}
                  className="text-xs font-bold text-primary transition-colors hover:underline"
                >
                  {t('Forgot password?')}
                </button>
              </div>
            </div>

            <Button type="submit" className="h-12 w-full rounded-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              {isLoading ? t('Signing in…') : t('Sign in')}
              {!isLoading && <ArrowRight className="ml-auto h-4 w-4 transition-transform group-hover:translate-x-1" />}
            </Button>
          </form>
        </Form>

        {import.meta.env.DEV && (
          <div className="relative mt-6 rounded-2xl border border-dashed border-primary/25 bg-primary/5 p-4">
            <p className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
              <Sparkles className="h-3.5 w-3.5" /> {t('Quick demo access')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => fillDemo(account)}
                  className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card/80 px-3 py-2.5 text-left text-xs font-bold transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><account.icon className="h-3.5 w-3.5" /></span>
                  {account.role}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="my-6 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <p className="relative text-center text-sm text-muted-foreground">
          {t('New to Tangail Watch?')}{' '}
          <Link to="/register" className="font-bold text-primary hover:underline">{t('Create an account')}</Link>
        </p>
      </motion.div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
        <Info className="h-3.5 w-3.5 text-primary" /> {t('Your session is protected by HTTP-only cookies.')}
      </p>
    </AuthShell>
  );
}
