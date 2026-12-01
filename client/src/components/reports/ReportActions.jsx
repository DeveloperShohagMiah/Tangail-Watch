import * as React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/lib/toast.jsx';
import { Flag, Share2, Link2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog.jsx';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form.jsx';
import { Textarea } from '@/components/ui/textarea.jsx';
import { FormTextarea } from '@/components/forms/FormTextarea.jsx';
import { createAbuseSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { useReportAbuseMutation } from '@/features/reports/reportsApi.js';
import { errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
export function ShareButton({ title, id }) {
  const { t } = useLanguage();
  const [copied, setCopied] = React.useState(false);
  const url = `${window.location.origin}/reports/${id}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    setCopied(true);
    toast.success(t("Link copied to clipboard"));
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: `${title} — Tangail Watch`, url });
      } catch {
        /* user cancelled */
      }
    } else {
      copy();
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={nativeShare}>
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {copied ? t("Copied") : t("Share")}
    </Button>
  );
}

export function ReportAbuseDialog({ reportId, isAuthenticated }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);
  const [reportAbuse, { isLoading }] = useReportAbuseMutation();
  const form = useForm({ resolver: useZodResolver(createAbuseSchema), defaultValues: { reason: '' } });

  const onSubmit = async (values) => {
    try {
      await reportAbuse({ id: reportId, reason: values.reason }).unwrap();
      toast.success(t("Thank you. Our moderators will review this report."));
      form.reset();
      setOpen(false);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
          <Flag className="h-4 w-4" />{t("Report inappropriate")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Report this content")}</DialogTitle>
          <DialogDescription>{t("Tell our moderators why this report should be reviewed. Do not include personal information.")}</DialogDescription>
        </DialogHeader>
        {!isAuthenticated ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{t("Sign in to flag a report.")}</p>
            <Button onClick={() => navigate('/login', { state: { from: window.location.pathname } })}>{t("Sign in")}</Button>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormTextarea control={form.control} name="reason" label={t("Reason")} placeholder={t("Briefly describe the concern…")} rows={4} required />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("Cancel")}</Button>
                <Button type="submit" disabled={isLoading}>{isLoading ? 'Sending…' : t("Submit")}</Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
