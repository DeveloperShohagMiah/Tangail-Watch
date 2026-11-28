import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Send, Save, Info, AlertTriangle, MapPin, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';
import { Form } from '@/components/ui/form.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { FormTextarea } from '@/components/forms/FormTextarea.jsx';
import { FormSelect } from '@/components/forms/FormSelect.jsx';
import { FormCheckbox } from '@/components/forms/FormCheckbox.jsx';
import { FormDatePicker } from '@/components/forms/FormDatePicker.jsx';
import { FormImageUpload } from '@/components/forms/FormImageUpload.jsx';
import { LocationPicker } from '@/components/maps/LocationPicker.jsx';
import { useCreateReportMutation } from '@/features/reports/reportsApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { createReportSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { PRIORITIES, UPZILAS } from '@/lib/constants.js';
import { buildFormData, errorMessage, CategoryIcon } from '@/lib/utils.js';

import { t } from '@/utils/localization.js';
import { useLanguage } from '@/hooks/useLanguage.js';
const DRAFT_KEY = 'tangail-watch-report-draft';
const emptyValues = {
  title: '',
  description: '',
  category: '',
  subcategory: '',
  district: 'Tangail',
  upazila: '',
  unionOrWard: '',
  locality: '',
  latitude: null,
  longitude: null,
  dateObserved: new Date(),
  priority: 'medium',
  visibility: 'public',
  isSensitive: false,
  additionalInfo: '',
  images: [],
};

function Section({ number, title, description, children }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">{number}</span>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            {description && <CardDescription className="mt-0.5">{description}</CardDescription>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">{children}</CardContent>
    </Card>
  );
}

export default function ReportIssuePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [createReport, { isLoading }] = useCreateReportMutation();
  const { data: categoriesData } = useGetCategoriesQuery();
  const [draftRestored, setDraftRestored] = React.useState(false);
  const categories = (categoriesData?.data || []).filter((category) => !category.parentCategory);

  const form = useForm({
    resolver: useZodResolver(createReportSchema),
    defaultValues: emptyValues,
    mode: 'onBlur',
  });
  const { watch, setValue, getValues, reset } = form;
  const categoryId = watch('category');
  const isSensitive = watch('isSensitive');
  const coordinates = watch('latitude');

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        reset({
          ...emptyValues,
          ...parsed,
          dateObserved: parsed.dateObserved ? new Date(parsed.dateObserved) : new Date(),
          images: [],
        });
        setDraftRestored(true);
      }
    } catch {
      localStorage.removeItem(DRAFT_KEY);
    }
  }, [reset]);

  const subcategories = React.useMemo(() => {
    const parent = categories.find((category) => category.id === categoryId);
    return (parent?.subcategories || []).map((child) => ({ value: child.id, label: child.name }));
  }, [categories, categoryId]);

  const saveDraft = () => {
    const { images: _images, ...values } = getValues();
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...values, dateObserved: values.dateObserved?.toISOString?.() || values.dateObserved }));
    toast.success(t("Draft saved on this device"));
  };

  const discardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    reset(emptyValues);
    setDraftRestored(false);
    toast.success(t("Draft discarded"));
  };

  const submit = async (values, asDraft = false) => {
    const payload = { ...values, draft: asDraft };
    if (asDraft) payload.visibility = 'private';
    const formData = buildFormData(payload);
    if (!asDraft && !formData.has('images')) {
      formData.delete('images');
    }
    try {
      const result = await createReport(formData).unwrap();
      localStorage.removeItem(DRAFT_KEY);
      toast.success(asDraft ? t("Draft saved") : 'Report submitted for moderation');
      navigate(asDraft ? '/dashboard/my-reports' : `/dashboard/my-reports/${result.data.report.id}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="mx-auto mb-8 max-w-3xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">{t("Community reporting")}</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("Report an issue")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("Tell us what you noticed and where. Your report will be reviewed by moderators before it appears publicly. Sensitive concerns can be submitted privately.")}</p>
      </div>

      {draftRestored && (
        <Alert variant="info" className="mx-auto mb-6 max-w-3xl">
          <Save className="h-4 w-4" />
          <AlertTitle>{t("A saved draft was restored")}</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>{t("We restored your unsaved changes from this device.")}</span>
            <Button type="button" variant="outline" size="sm" onClick={discardDraft}>{t("Discard draft")}</Button>
          </AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit((values) => submit(values, false))} className="mx-auto max-w-3xl space-y-6">
          <Section number="1" title={t("About the issue")} description={t("A clear title and description help moderators understand the problem.")}>
            <FormInput control={form.control} name="title" label={t("Report title")} placeholder={t("e.g. Deep pothole near the bus stand")} description={t("Keep it short and specific.")} required />
            <FormTextarea
              control={form.control}
              name="description"
              label={t("What did you observe?")}
              placeholder={t("Describe the issue, how long it has been there, and who it affects…")}
              rows={6}
              description={t("Do not include personal information about individuals.")}
              required
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormSelect
                control={form.control}
                name="category"
                label={t("Category")}
                placeholder={t("Choose a category")}
                options={categories.map((category) => ({ value: category.id, label: category.name }))}
                required
              />
              {subcategories.length > 0 && (
                <FormSelect control={form.control} name="subcategory" label={t("Subcategory (optional)")} placeholder={t("Choose a subcategory")} options={subcategories} />
              )}
            </div>
            {categoryId && (
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                <CategoryIcon name={categories.find((c) => c.id === categoryId)?.icon} className="h-4 w-4 text-primary" />{t("Category helps route your report to the right reviewers.")}</div>
            )}
          </Section>

          <Section number="2" title={t("Location")} description={t("Exact coordinates are optional — you can describe the place instead.")}>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormSelect control={form.control} name="upazila" label={t("Upazila")} placeholder={t("Choose an upazila")} options={UPZILAS.map((value) => ({ value, label: value }))} required />
              <FormInput control={form.control} name="unionOrWard" label={t("Union, municipality or ward")} placeholder={t("e.g. Ward 4")} />
            </div>
            <FormInput control={form.control} name="locality" label={t("Locality or landmark")} placeholder={t("e.g. Near the central bus stand")} />
            <div>
              <p className="mb-2 text-sm font-medium">{t("Pick a point on the map")}<span className="font-normal text-muted-foreground">{t("(optional)")}</span></p>
              <LocationPicker
                value={coordinates != null ? { lat: coordinates, lng: watch('longitude') } : null}
                onChange={(position) => {
                  setValue('latitude', position?.lat ?? null, { shouldValidate: true });
                  setValue('longitude', position?.lng ?? null, { shouldValidate: true });
                }}
              />
            </div>
          </Section>

          <Section number="3" title={t("Photos & details")} description={t("Photos help reviewers, but are not required.")}>
            <FormImageUpload control={form.control} name="images" />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormDatePicker control={form.control} name="dateObserved" label={t("When did you observe it?")} required />
              <FormSelect control={form.control} name="priority" label={t("Priority")} options={PRIORITIES} description={t("How urgent does this appear to be?")} />
            </div>
            <FormTextarea
              control={form.control}
              name="additionalInfo"
              label={t("Additional information (optional)")}
              placeholder={t("Anything else moderators should know…")}
              rows={3}
            />
          </Section>

          <Section number="4" title={t("Visibility & privacy")} description={t("Choose how this report should be handled.")}>
            <FormCheckbox
              control={form.control}
              name="isSensitive"
              label={t("This is a sensitive or suspected violation report")}
              description={t("Sensitive reports are restricted to authorised reviewers and their exact location is masked. They are never published automatically.")}
            />
            {isSensitive ? (
              <Alert variant="warning">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{t("Restricted visibility required")}</AlertTitle>
                <AlertDescription className="space-y-3">
                  <p>{t("Sensitive reports are treated as unverified allegations. Do not name individuals or share personal details.")}</p>
                  <FormSelect
                    control={form.control}
                    name="visibility"
                    label={t("Visibility")}
                    options={[{ value: 'restricted', label: t("Restricted — authorised reviewers only") }, { value: 'private', label: t("Private — only you and administrators") }]}
                    required
                  />
                </AlertDescription>
              </Alert>
            ) : (
              <FormSelect
                control={form.control}
                name="visibility"
                label={t("Visibility after approval")}
                options={[
                  { value: 'public', label: t("Public — visible to everyone after approval") },
                  { value: 'private', label: t("Private — only you and administrators") },
                ]}
                description={t("All reports are reviewed before publication either way.")}
              />
            )}
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>{t("Tangail Watch is not an emergency service and has no affiliation with any government authority. For emergencies, contact emergency services directly.")}</AlertDescription>
            </Alert>
          </Section>

          <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary">{t("Moderated")}</Badge>
              <Badge variant="secondary">{t("Privacy aware")}</Badge>
              <Badge variant="secondary">{t("No fake statistics")}</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={saveDraft} disabled={isLoading}><Save className="h-4 w-4" />{t("Save draft")}</Button>
              <Button type="submit" disabled={isLoading}>
                <Send className="h-4 w-4" /> {isLoading ? t("Submitting…") : t("Submit report")}
              </Button>
            </div>
          </div>
        </form>
      </Form>

      <div className="mx-auto mt-8 max-w-3xl">
        <Button variant="link" size="sm" className="px-0" onClick={() => navigate('/about#guidelines')}>{t("Read our community guidelines before submitting")}<ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
