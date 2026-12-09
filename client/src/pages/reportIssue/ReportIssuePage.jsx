import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from '@/lib/toast.jsx';
import { Send, Save, Info, AlertTriangle, MapPin, ChevronRight, ShieldCheck, Check } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx';
import { Form } from '@/components/ui/form.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { FormTextarea } from '@/components/forms/FormTextarea.jsx';
import { FormSelect } from '@/components/forms/FormSelect.jsx';
import { FormCheckbox } from '@/components/forms/FormCheckbox.jsx';
import { FormDatePicker } from '@/components/forms/FormDatePicker.jsx';
import { FormImageUpload } from '@/components/forms/FormImageUpload.jsx';
import { LocationPicker } from '@/components/maps/LocationPicker.jsx';
import {
  useCreateReportMutation,
  useGetReportQuery,
  useUpdateDraftMutation,
  useSubmitDraftMutation,
} from '@/features/reports/reportsApi.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { createReportSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { PRIORITIES, UPZILAS } from '@/lib/constants.js';
import { buildFormData, errorMessage, CategoryIcon, cn } from '@/lib/utils.js';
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

function Section({ id, number, title, description, children }) {
  return (
    <Card id={id} role="region" aria-labelledby={`${id}-title`} className="scroll-mt-24 rounded-xl border-border shadow-sm">
      <CardHeader className="border-b border-border pb-5">
        <div className="flex items-center gap-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/10 text-sm font-semibold text-primary" aria-hidden>{number}</span>
          <div className="min-w-0">
            <CardTitle id={`${id}-title`} className="text-lg font-semibold tracking-tight">{title}</CardTitle>
            {description && <CardDescription className="mt-1 text-sm">{description}</CardDescription>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-6 sm:pt-6">{children}</CardContent>
    </Card>
  );
}

export default function ReportIssuePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const draftId = searchParams.get('draft');
  const [createReport, { isLoading: isCreating }] = useCreateReportMutation();
  const [updateDraft, { isLoading: isUpdatingDraft }] = useUpdateDraftMutation();
  const [submitDraft, { isLoading: isSubmittingDraft }] = useSubmitDraftMutation();
  const { data: draftData } = useGetReportQuery(draftId, { skip: !draftId });
  const isLoading = isCreating || isUpdatingDraft || isSubmittingDraft;
  const { data: categoriesData, isLoading: categoriesLoading } = useGetCategoriesQuery();
  const [draftRestored, setDraftRestored] = React.useState(false);
  const categories = React.useMemo(
    () => (categoriesData?.data || []).filter((category) => !category.parentCategory),
    [categoriesData],
  );

  const form = useForm({
    resolver: useZodResolver(createReportSchema),
    defaultValues: emptyValues,
    mode: 'onBlur',
  });
  const { watch, setValue, getValues, reset } = form;
  const [title, description, categoryId, upazila, latitude, longitude, isSensitive] = watch([
    'title', 'description', 'category', 'upazila', 'latitude', 'longitude', 'isSensitive',
  ]);

  React.useEffect(() => {
    if (draftId) return;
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
  }, [reset, draftId]);

  // Continue editing a draft saved on the server (?draft=<id>).
  React.useEffect(() => {
    const report = draftData?.data?.report;
    if (!draftId || !report?.isDraft) return;
    const coords = report.location?.coordinates || [];
    const hasPoint = Boolean(coords[0] || coords[1]);
    reset({
      ...emptyValues,
      title: report.title || '',
      description: (report.description || '').split('\n\nAdditional information:')[0],
      category: report.category?.id || '',
      subcategory: report.subcategory?.id || '',
      district: report.district || 'Tangail',
      upazila: report.upazila || '',
      unionOrWard: report.unionOrWard || '',
      locality: report.locality || '',
      latitude: hasPoint ? coords[1] : null,
      longitude: hasPoint ? coords[0] : null,
      dateObserved: report.dateObserved ? new Date(report.dateObserved) : new Date(),
      priority: report.priority || 'medium',
      visibility: report.visibility === 'private' ? 'public' : report.visibility || 'public',
      isSensitive: Boolean(report.isSensitive),
      additionalInfo: '',
      images: [],
    });
  }, [draftId, draftData, reset]);

  const selectedCategory = React.useMemo(() => categories.find((c) => c.id === categoryId), [categories, categoryId]);
  const subcategories = React.useMemo(
    () => (selectedCategory?.subcategories || []).map((child) => ({ value: child.id, label: child.name })),
    [selectedCategory],
  );

  // Progress: the four required fields the visitor must fill in themselves.
  const required = [Boolean(title?.trim()), Boolean(description?.trim()), Boolean(categoryId), Boolean(upazila)];
  const completed = required.filter(Boolean).length;
  const steps = [
    { id: 'about', label: t('About the issue'), done: required[0] && required[1] && required[2] },
    { id: 'location', label: t('Location'), done: required[3] },
    { id: 'details', label: t('Photos & details'), done: false },
    { id: 'privacy', label: t('Visibility & privacy'), done: false },
  ];

  const saveDraft = async () => {
    const { images: _images, ...values } = getValues();
    const payload = { ...values, draft: true, visibility: 'private' };
    const formData = buildFormData(payload);
    try {
      const result = draftId
        ? await updateDraft({ id: draftId, formData }).unwrap()
        : await createReport(formData).unwrap();
      localStorage.removeItem(DRAFT_KEY);
      setDraftRestored(false);
      if (!draftId) setSearchParams({ draft: result.data.report.id }, { replace: true });
      toast.success(t('Draft saved'));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const discardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    reset(emptyValues);
    setDraftRestored(false);
    toast.success(t('Draft discarded'));
  };

  const submit = async (values) => {
    const formData = buildFormData(values);
    try {
      const result = draftId
        ? await submitDraft({ id: draftId, payload: formData }).unwrap()
        : await createReport(formData).unwrap();
      localStorage.removeItem(DRAFT_KEY);
      toast.success(t('Report submitted for moderation'));
      navigate(`/dashboard/my-reports/${result.data.report.id}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className="container-page py-8 lg:py-14">
      <header className="mb-10 max-w-3xl">
        <p className="text-sm font-medium text-primary">{t('Community reporting')}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{t('Report an issue')}</h1>
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">{t('Tell us what you noticed and where. Your report will be reviewed by moderators before it appears publicly. Sensitive concerns can be submitted privately.')}</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
        {/* Progress + steps */}
        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label={t('Your progress')}>
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">{t('Required fields')}</span>
              <span className="tabular-nums text-muted-foreground">{completed}/{required.length}</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={required.length} aria-valuenow={completed}>
              <div className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(completed / required.length) * 100}%` }} />
            </div>
            <ol className="mt-5 hidden space-y-1 lg:block">
              {steps.map((step, i) => (
                <li key={step.id}>
                  <a href={`#${step.id}`} className="focus-ring flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground">
                    <span className={cn('grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-medium', step.done ? 'border-primary bg-primary text-primary-foreground' : 'border-border')}>
                      {step.done ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
                    </span>
                    {step.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
          <ul className="mt-5 hidden space-y-2 px-1 text-sm text-muted-foreground lg:block">
            {[t('Moderated'), t('Privacy aware')].map((label) => (
              <li key={label} className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" aria-hidden />{label}</li>
            ))}
          </ul>
          <Button variant="link" size="sm" className="mt-3 hidden w-full justify-start whitespace-normal px-1 py-1.5 text-left font-medium leading-snug lg:inline-flex" onClick={() => navigate('/about#guidelines')}>
            <span className="min-w-0">{t('Read our community guidelines before submitting')}</span>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
          </Button>
        </aside>

        <div className="min-w-0">
          {draftRestored && (
            <Alert variant="info" className="mb-6">
              <Save className="h-4 w-4" />
              <AlertTitle>{t('A saved draft was restored')}</AlertTitle>
              <AlertDescription className="flex flex-wrap items-center gap-3">
                <span>{t('We restored your unsaved changes from this device.')}</span>
                <Button type="button" variant="outline" size="sm" onClick={discardDraft}>{t('Discard draft')}</Button>
              </AlertDescription>
            </Alert>
          )}

          {draftId && draftData?.data?.report?.isDraft && (
            <Alert variant="info" className="mb-6">
              <Save className="h-4 w-4" />
              <AlertTitle>{t('Editing a saved draft')}</AlertTitle>
              <AlertDescription>{t('Changes are saved to your draft. Submit it when it is ready for moderation.')}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit((values) => submit(values))} className="space-y-6" noValidate>
              <Section id="about" number="1" title={t('About the issue')} description={t('A clear title and description help moderators understand the problem.')}>
                <FormInput control={form.control} name="title" label={t('Report title')} placeholder={t('e.g. Deep pothole near the bus stand')} description={t('Keep it short and specific.')} required />
                <FormTextarea
                  control={form.control}
                  name="description"
                  label={t('What did you observe?')}
                  placeholder={t('Describe the issue, how long it has been there, and who it affects…')}
                  rows={6}
                  description={t('Do not include personal information about individuals.')}
                  required
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormSelect
                    control={form.control}
                    name="category"
                    label={t('Category')}
                    placeholder={categoriesLoading ? t('Loading…') : t('Choose a category')}
                    options={categories.map((category) => ({ value: category.id, label: t(category.name) }))}
                    required
                  />
                  {subcategories.length > 0 && (
                    <FormSelect control={form.control} name="subcategory" label={t('Subcategory (optional)')} placeholder={t('Choose a subcategory')} options={subcategories} />
                  )}
                </div>
                {selectedCategory && (
                  <p className="flex items-center gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                    <CategoryIcon name={selectedCategory.icon} className="h-4 w-4 shrink-0 text-primary" />
                    {t('Category helps route your report to the right reviewers.')}
                  </p>
                )}
              </Section>

              <Section id="location" number="2" title={t('Location')} description={t('Exact coordinates are optional — you can describe the place instead.')}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormSelect control={form.control} name="upazila" label={t('Upazila')} placeholder={t('Choose an upazila')} options={UPZILAS.map((value) => ({ value, label: t(value) }))} required />
                  <FormInput control={form.control} name="unionOrWard" label={t('Union, municipality or ward')} placeholder={t('e.g. Ward 4')} />
                </div>
                <FormInput control={form.control} name="locality" label={t('Locality or landmark')} placeholder={t('e.g. Near the central bus stand')} />
                <div className="overflow-hidden rounded-xl border border-border bg-muted/30 p-1.5">
                  <p className="flex items-center gap-2 px-2 pb-2 pt-1 text-sm font-medium">
                    <MapPin className="h-4 w-4 text-primary" aria-hidden />{t('Pick a point on the map')}
                    <span className="font-normal text-muted-foreground">{t('(optional)')}</span>
                  </p>
                  <LocationPicker
                    value={latitude != null ? { lat: latitude, lng: longitude } : null}
                    onChange={(position) => {
                      setValue('latitude', position?.lat ?? null, { shouldValidate: true });
                      setValue('longitude', position?.lng ?? null, { shouldValidate: true });
                    }}
                  />
                </div>
              </Section>

              <Section id="details" number="3" title={t('Photos & details')} description={t('Photos help reviewers, but are not required.')}>
                <FormImageUpload control={form.control} name="images" />
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormDatePicker control={form.control} name="dateObserved" label={t('When did you observe it?')} description={t('An approximate date is fine.')} required />
                  <FormSelect control={form.control} name="priority" label={t('Priority')} options={PRIORITIES.map((item) => ({ value: item.value, label: t(item.label) }))} description={t('How urgent does this appear to be?')} />
                </div>
                <FormTextarea
                  control={form.control}
                  name="additionalInfo"
                  label={t('Additional information (optional)')}
                  placeholder={t('Anything else moderators should know…')}
                  rows={3}
                />
              </Section>

              <Section id="privacy" number="4" title={t('Visibility & privacy')} description={t('Choose how this report should be handled.')}>
                <FormCheckbox
                  control={form.control}
                  name="isSensitive"
                  label={t('This is a sensitive or suspected violation report')}
                  description={t('Sensitive reports are restricted to authorised reviewers and their exact location is masked. They are never published automatically.')}
                />
                {isSensitive ? (
                  <Alert variant="warning">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>{t('Restricted visibility required')}</AlertTitle>
                    <AlertDescription className="space-y-3">
                      <p>{t('Sensitive reports are treated as unverified allegations. Do not name individuals or share personal details.')}</p>
                      <FormSelect
                        control={form.control}
                        name="visibility"
                        label={t('Visibility')}
                        options={[{ value: 'restricted', label: t('Restricted — authorised reviewers only') }, { value: 'private', label: t('Private — only you and administrators') }]}
                        required
                      />
                    </AlertDescription>
                  </Alert>
                ) : (
                  <FormSelect
                    control={form.control}
                    name="visibility"
                    label={t('Visibility after approval')}
                    options={[
                      { value: 'public', label: t('Public — visible to everyone after approval') },
                      { value: 'private', label: t('Private — only you and administrators') },
                    ]}
                    description={t('All reports are reviewed before publication either way.')}
                  />
                )}
                <Alert>
                  <div className="flex items-start gap-3">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-info" aria-hidden />
                    <AlertDescription className="flex-1 leading-relaxed">
                      {t('Tangail Watch is not an emergency service and has no affiliation with any government authority. For emergencies, contact emergency services directly.')}
                    </AlertDescription>
                  </div>
                </Alert>
              </Section>

              {/* Sticky action bar */}
              <div className=" bottom-4 z-30 rounded-xl border border-border bg-background/90 p-4 shadow-lg backdrop-blur">
                <div className="mb-3 rounded-lg border border-amber-400 bg-amber-200 px-4 py-3 text-black">
                  <div className="flex gap-2 items-center">
                    <Info size={14} className='text-amber-600' />
                    <p className="text-sm font-bold">{t('Moderation notice')}</p>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed">
                    {t('Your report will not be published immediately. Before publication, a moderator will review and approve it.')}
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                    {completed === required.length ? t('Ready to submit') : `${t('Required fields')}: ${completed}/${required.length}`}
                  </p>
                  <div className="grid w-full grid-cols-2 gap-2.5 sm:w-[23rem]">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={saveDraft}
                      disabled={isLoading}
                      className="h-12 w-full rounded-xl px-3 text-sm font-bold"
                    >
                      <Save className="h-4 w-4 shrink-0" />{t('Save draft')}
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="h-12 w-full rounded-xl px-3 text-sm font-bold"
                    >
                      <Send className="h-4 w-4 shrink-0" />{isLoading ? t('Submitting…') : t('Submit report')}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Form>

          <Button variant="link" size="sm" className="mt-6 w-full justify-start whitespace-normal px-0 py-1.5 text-left font-medium leading-snug lg:hidden" onClick={() => navigate('/about#guidelines')}>
            <span className="min-w-0">{t('Read our community guidelines before submitting')}</span>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}