import * as React from 'react';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { toast } from '@/lib/toast.jsx';
import { Camera, KeyRound, UserRound, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.jsx';
import { Form } from '@/components/ui/form.jsx';
import { Separator } from '@/components/ui/separator.jsx';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { FormSelect } from '@/components/forms/FormSelect.jsx';
import { FormSwitch } from '@/components/forms/FormSwitch.jsx';
import { useUpdateProfileMutation, useChangePasswordMutation, useUpdateAvatarMutation, useDeleteAccountMutation } from '@/features/auth/authApi.js';
import { selectCurrentUser } from '@/features/auth/authSlice.js';
import { createProfileSchema, createPasswordChangeSchema } from '@/lib/schemas.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import { UPZILAS } from '@/lib/constants.js';
import { getInitials, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import { t } from '@/utils/localization.js';
export default function ProfilePage() {
  const { t } = useLanguage();
  const user = useSelector(selectCurrentUser);
  const [updateProfile, { isLoading: savingProfile }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: savingPassword }] = useChangePasswordMutation();
  const [updateAvatar, { isLoading: uploading }] = useUpdateAvatarMutation();
  const [deleteAccount, { isLoading: deleting }] = useDeleteAccountMutation();
  const fileRef = React.useRef(null);

  const profileForm = useForm({
    resolver: useZodResolver(createProfileSchema),
    defaultValues: {
      name: user?.name || '',
      locality: user?.locality || '',
      upazila: user?.upazila || '',
      phone: user?.phone || '',
      privacy: { showEmail: false, showLocation: true },
    },
  });

  const passwordForm = useForm({
    resolver: useZodResolver(createPasswordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  React.useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || '',
        locality: user.locality || '',
        upazila: user.upazila || '',
        phone: user.phone || '',
        privacy: { showEmail: false, showLocation: true },
      });
    }
  }, [user?.name, user?.locality, user?.upazila]); // eslint-disable-line react-hooks/exhaustive-deps

  const onProfile = async (values) => {
    try {
      await updateProfile(values).unwrap();
      toast.success(t("Profile updated"));
    } catch (error) { toast.error(errorMessage(error)); }
  };

  const onPassword = async (values) => {
    try {
      await changePassword(values).unwrap();
      passwordForm.reset();
      toast.success(t("Password changed successfully"));
    } catch (error) { toast.error(errorMessage(error)); }
  };

  const onAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      await updateAvatar(formData).unwrap();
      toast.success(t("Profile photo updated"));
    } catch (error) { toast.error(errorMessage(error)); }
    event.target.value = '';
  };

  const onDelete = async () => {
    try {
      await deleteAccount().unwrap();
      toast.success(t("Your account has been deleted"));
    } catch (error) { toast.error(errorMessage(error)); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <Card className="h-fit">
        <CardContent className="flex flex-col items-center p-6 text-center">
          <div className="relative">
            <Avatar className="h-24 w-24 text-2xl">
              {user?.profileImage && <AvatarImage src={user.profileImage} alt="" />}
              <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
            </Avatar>
            <button type="button" onClick={() => fileRef.current?.click()} className="absolute bottom-0 right-0 rounded-full bg-primary p-2 text-primary-foreground shadow-sm" aria-label={t("Change profile photo")}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onAvatar} />
          </div>
          <h3 className="mt-4 text-lg font-semibold">{user?.name}</h3>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <p className="mt-3 text-xs text-muted-foreground">Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '—'}</p>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><UserRound className="h-4 w-4 text-primary" />{t("Personal information")}</CardTitle><CardDescription>{t("Update the details shown on your account.")}</CardDescription></CardHeader>
          <CardContent>
            <Form {...profileForm}>
              <form onSubmit={profileForm.handleSubmit(onProfile)} className="space-y-5">
                <FormInput control={profileForm.control} name="name" label={t("Full name")} required />
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormInput control={profileForm.control} name="locality" label={t("Locality")} placeholder={t("Your neighbourhood")} />
                  <FormSelect control={profileForm.control} name="upazila" label={t("Upazila")} placeholder={t("Select upazila")} options={UPZILAS.map((value) => ({ value, label: t(value) }))} />
                </div>
                <FormInput control={profileForm.control} name="phone" label={t("Phone (optional)")} placeholder={t("Not shared publicly")} />
                <Separator />
                <p className="text-sm font-medium">{t("Privacy preferences")}</p>
                <FormSwitch control={profileForm.control} name="privacy.showEmail" label={t("Show email on my public profile")} description={t("Off by default.")} />
                <FormSwitch control={profileForm.control} name="privacy.showLocation" label={t("Show my locality")} description={t("Only a general area is ever shown.")} />
                <Button type="submit" disabled={savingProfile}>{savingProfile ? 'Saving…' : t("Save changes")}</Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><KeyRound className="h-4 w-4 text-primary" />{t("Change password")}</CardTitle><CardDescription>{t("Use a strong, unique password.")}</CardDescription></CardHeader>
          <CardContent>
            <Form {...passwordForm}>
              <form onSubmit={passwordForm.handleSubmit(onPassword)} className="space-y-5">
                <FormInput control={passwordForm.control} name="currentPassword" label={t("Current password")} type="password" required autoComplete="current-password" />
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormInput control={passwordForm.control} name="newPassword" label={t("New password")} type="password" required autoComplete="new-password" />
                  <FormInput control={passwordForm.control} name="confirmPassword" label={t("Confirm new password")} type="password" required autoComplete="new-password" />
                </div>
                <Button type="submit" disabled={savingPassword}>{savingPassword ? t("Updating…") : t("Update password")}</Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="border-destructive/30">
          <CardHeader><CardTitle className="text-base text-destructive">{t("Danger zone")}</CardTitle><CardDescription>{t("Deleting your account is permanent.")}</CardDescription></CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="destructive"><Trash2 className="h-4 w-4" />{t("Delete account")}</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t("Delete your account?")}</AlertDialogTitle>
                  <AlertDialogDescription>{t("This cannot be undone. Your reports and notifications will be removed. If you have questions, contact a moderator first.")}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
                  <AlertDialogAction onClick={onDelete} disabled={deleting} className="bg-destructive hover:bg-destructive/90">{deleting ? t("Deleting…") : t("Yes, delete my account")}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
