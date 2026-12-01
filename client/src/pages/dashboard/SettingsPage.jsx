import * as React from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from '@/lib/toast.jsx';
import { Settings2, Moon, Bell, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Form } from '@/components/ui/form.jsx';
import { FormSwitch } from '@/components/forms/FormSwitch.jsx';
import { Separator } from '@/components/ui/separator.jsx';

import { useLanguage } from '@/hooks/useLanguage.js';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader.jsx';
const settingsSchema = z.object({
  darkMode: z.boolean(),
  compact: z.boolean(),
  emailDigest: z.boolean(),
  safetyTips: z.boolean(),
});

const STORAGE_KEY = 'tangail-watch-preferences';

export function applyPreferences(preferences) {
  document.documentElement.classList.toggle('dark', Boolean(preferences.darkMode));
  document.documentElement.dataset.compact = String(Boolean(preferences.compact));
}

export function loadPreferences() {
  try {
    return { darkMode: false, compact: false, emailDigest: true, safetyTips: true, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return { darkMode: false, compact: false, emailDigest: true, safetyTips: true };
  }
}

export default function SettingsPage() {
  const { t } = useLanguage();
  const form = useForm({ resolver: zodResolver(settingsSchema), defaultValues: loadPreferences() });

  React.useEffect(() => {
    applyPreferences(loadPreferences());
  }, []);

  const onSubmit = (values) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    applyPreferences(values);
    toast.success(t("Preferences saved on this device"));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <DashboardPageHeader title={t('Settings')} description={t('Personalise how Tangail Watch looks and behaves on this device.')} icon={Settings2} />

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Settings2 className="h-4 w-4 text-primary" />{t("Display & notifications")}</CardTitle><CardDescription>{t("These preferences are stored locally on your device.")}</CardDescription></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormSwitch control={form.control} name="darkMode" label={t("Dark mode")} description={t("Use a darker colour theme.")} />
              <Separator />
              <FormSwitch control={form.control} name="compact" label={t("Compact layout")} description={t("Show more information in less space.")} />
              <Separator />
              <FormSwitch control={form.control} name="emailDigest" label={t("Notification digest")} description={t("Preference noted for future email updates. In-app notifications are always on.")} />
              <Separator />
              <FormSwitch control={form.control} name="safetyTips" label={t("Show safety reminders")} description={t("Display community safety notices on report pages.")} />
              <div className="flex justify-end pt-2"><Button type="submit" disabled={!form.formState.isDirty}>{t("Save preferences")}</Button></div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="h-4 w-4 text-primary" />{t("Account & privacy")}</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">{t("Profile details, privacy choices and password changes are managed from your profile page.")}</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/dashboard/profile"><Bell className="h-4 w-4" />{t("Profile & privacy")}</Link></Button>
            <Button asChild variant="outline" size="sm"><Link to="/about#privacy"><Moon className="h-4 w-4" />{t("Privacy policy")}</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
