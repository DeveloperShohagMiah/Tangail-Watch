import * as React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from '@/lib/toast.jsx';
import { Plus, Pencil, Trash2, Tags, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Switch } from '@/components/ui/switch.jsx';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog.jsx';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog.jsx';
import { Form } from '@/components/ui/form.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { FormTextarea } from '@/components/forms/FormTextarea.jsx';
import { FormSelect } from '@/components/forms/FormSelect.jsx';
import { FormSwitch } from '@/components/forms/FormSwitch.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { EmptyState, ErrorState } from '@/components/common/StateViews.jsx';
import { CategoryIcon, cn, errorMessage, slugify } from '@/lib/utils.js';
import { createCategorySchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { CATEGORY_ICON_OPTIONS } from '@/lib/constants.js';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { useCreateCategoryMutation as useAdminCreate, useUpdateCategoryMutation as useAdminUpdate, useDeleteCategoryMutation as useAdminDelete } from '@/features/admin/adminApi.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader.jsx';
const defaults = { name: '', slug: '', description: '', icon: 'circle-help', parentCategory: '', isActive: true, sortOrder: 0 };

export default function AdminCategoriesPage() {
  const { t } = useLanguage();
  const { data, isLoading, isError, error, refetch } = useGetCategoriesQuery({ includeInactive: 'true' });
  const [createCategory] = useAdminCreate();
  const [updateCategory] = useAdminUpdate();
  const [deleteCategory] = useAdminDelete();
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState(null);
  const [slugEdited, setSlugEdited] = React.useState(false);
  const [shaking, setShaking] = React.useState(false);
  const form = useForm({ resolver: useZodResolver(createCategorySchema), defaultValues: defaults });
  const nameValue = form.watch('name');
  const setSlugValue = form.setValue;
  const categories = data?.data || [];
  const parents = categories.filter((category) => !category.parentCategory);

  // Keep the slug in sync with the title until the user customises it manually.
  React.useEffect(() => {
    if (slugEdited) return;
    setSlugValue('slug', slugify(nameValue), { shouldValidate: true, shouldDirty: false });
  }, [nameValue, slugEdited, setSlugValue]);

  // Outside clicks must not dismiss the form — shake it to signal that.
  const shakeForm = React.useCallback(() => {
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
  }, []);

  const openCreate = () => {
    setEditing(null);
    setSlugEdited(false);
    form.reset(defaults);
    setOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setSlugEdited(true);
    form.reset({
      name: category.name,
      slug: category.slug || '',
      description: category.description || '',
      icon: category.icon || 'circle-help',
      parentCategory: category.parentCategory || '',
      isActive: Boolean(category.isActive),
      sortOrder: category.sortOrder || 0,
    });
    setOpen(true);
  };

  const onSubmit = async (values) => {
    // Blank optional fields must not be sent as empty strings. An untouched
    // auto-generated slug is left out so the API can generate a unique one.
    const payload = {
      ...values,
      slug: slugEdited && values.slug ? values.slug : undefined,
      parentCategory: values.parentCategory || null,
    };
    try {
      if (editing) await updateCategory({ id: editing.id, ...payload }).unwrap();
      else await createCategory(payload).unwrap();
      toast.success(editing ? t("Category updated") : t("Category created"));
      setOpen(false);
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const onToggle = async (category, isActive) => {
    try {
      await updateCategory({ id: category.id, isActive }).unwrap();
      toast.success(isActive ? t("Category activated") : t("Category deactivated"));
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const onDelete = async (id) => {
    try {
      const result = await deleteCategory(id).unwrap();
      toast.success(result?.message || (result?.data?.deactivated ? 'Category deactivated (it is in use)' : t("Category deleted")));
    } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={t('Categories')}
        description={t('Organise how citizens classify their reports.')}
        icon={Tags}
        action={<Button className="rounded-md" onClick={openCreate}><Plus className="h-4 w-4" />{t('New category')}</Button>}
      />

      {isLoading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-md" />)}</div> : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : categories.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {parents.map((category) => (
            <Card key={category.id} className="h-full">
              <CardContent className="flex h-full min-h-[13rem] flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="shrink-0 rounded-lg bg-primary/10 p-2.5 text-primary"><CategoryIcon name={category.icon} className="h-5 w-5" /></div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold leading-snug" title={t(category.name)}>{t(category.name)}</p>
                      <p className="truncate text-xs leading-tight text-muted-foreground">/{category.slug}</p>
                    </div>
                  </div>
                  <Badge variant={category.isActive ? 'success' : 'secondary'}>{category.isActive ? t("Active") : t("Inactive")}</Badge>
                </div>
                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{t(category.description || 'No description')}</p>
                {category.subcategories?.length > 0 && (
                  <div className="my-3 flex flex-wrap items-center gap-1.5">
                    {category.subcategories.map((child) => (
                      <button key={child.id} onClick={() => openEdit(child)} className="flex items-center gap-1 rounded bg-muted px-2 pt-1.5 pb-1 text-xs hover:bg-accent">
                        <ChevronRight size={12} /> <span className='font-semibold'>{t(child.name)}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="mt-auto flex items-center justify-between border-t pt-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><Switch checked={category.isActive} onCheckedChange={(checked) => onToggle(category, checked)} aria-label={t("Toggle active")} />{t("Active")}</div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(category)} aria-label={t("Edit category")}><Pencil className="h-4 w-4" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive" aria-label={t("Delete category")}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>{t('Delete')} “{t(category.name)}”?</AlertDialogTitle><AlertDialogDescription>{t("If reports use this category it will be deactivated instead of deleted.")}</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>{t("Cancel")}</AlertDialogCancel><AlertDialogAction onClick={() => onDelete(category.id)} className="bg-destructive">{t("Delete")}</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : <EmptyState icon={Tags} title={t("No categories yet")} description={t("Create categories to organise reports.")} action={<Button onClick={openCreate}>{t("New category")}</Button>} />}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          onPointerDownOutside={(event) => {
            event.preventDefault();
            shakeForm();
          }}
          onInteractOutside={(event) => event.preventDefault()}
        >
          <DialogHeader><DialogTitle>{editing ? t("Edit category") : t("Create category")}</DialogTitle><DialogDescription>{t("Categories help citizens find the right place for their report.")}</DialogDescription></DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className={cn('space-y-4', shaking && 'animate-shake')}
              onAnimationEnd={(event) => {
                if (event.target === event.currentTarget) setShaking(false);
              }}
            >
              <FormInput control={form.control} name="name" label={t("Name")} placeholder={t("e.g. Road & Transport")} required />
              <FormInput
                control={form.control}
                name="slug"
                label={t("Slug")}
                placeholder={t("road-transport (auto-generated if blank)")}
                onChange={(event) => {
                  setSlugEdited(true);
                  setSlugValue('slug', event.target.value, { shouldValidate: true, shouldDirty: true });
                }}
              />
              <FormTextarea control={form.control} name="description" label={t("Description")} placeholder={t("What belongs in this category?")} rows={3} />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormSelect
                  control={form.control}
                  name="icon"
                  label={t("Icon")}
                  options={CATEGORY_ICON_OPTIONS.map((icon) => ({ value: icon, label: icon.replaceAll('-', ' ') }))}
                />
                <FormSelect
                  control={form.control}
                  name="parentCategory"
                  label={t("Parent category (optional)")}
                  placeholder={t("Top-level category")}
                  options={parents.filter((item) => item.id !== editing?.id).map((item) => ({ value: item.id, label: t(item.name) }))}
                />
              </div>
              <FormSwitch control={form.control} name="isActive" label={t("Active")} description={t("Inactive categories are hidden from the public form.")} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("Cancel")}</Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>{editing ? t("Save changes") : t("Create category")}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
