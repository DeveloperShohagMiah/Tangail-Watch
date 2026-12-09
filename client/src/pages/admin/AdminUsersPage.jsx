import * as React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from '@/lib/toast.jsx';
import { Search, Users, ShieldCheck, Ban, CheckCircle2, MoreHorizontal, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Form } from '@/components/ui/form.jsx';
import {
  Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription,
} from '@/components/ui/dialog.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/common/StateViews.jsx';
import FilterSelect from '@/components/common/FilterSelect.jsx';
import { PaginationControls } from '@/components/common/PaginationControls.jsx';
import { FormInput } from '@/components/forms/FormInput.jsx';
import { FormSelect } from '@/components/forms/FormSelect.jsx';
import { FormSwitch } from '@/components/forms/FormSwitch.jsx';
import {
  useGetAdminUsersQuery,
  useCreateAdminUserMutation,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
} from '@/features/admin/adminApi.js';
import { formatDate, getInitials, errorMessage } from '@/lib/utils.js';
import { createAdminUserSchema } from '@/lib/schemas.js';
import { UPZILAS } from '@/lib/constants.js';

import { useLanguage } from '@/hooks/useLanguage.js';
import { useZodResolver } from '@/hooks/useZodResolver.js';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader.jsx';
export default function AdminUsersPage() {
  const { t } = useLanguage();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState('');
  const [debounced, setDebounced] = React.useState('');
  const [role, setRole] = React.useState('');
  const [createOpen, setCreateOpen] = React.useState(false);
  const resolver = useZodResolver(createAdminUserSchema);
  const [createUser, { isLoading: creating }] = useCreateAdminUserMutation();
  const createForm = useForm({
    resolver,
    defaultValues: {
      name: '', email: '', password: '', confirmPassword: '',
      role: 'citizen', locality: '', upazila: '', isVerified: true,
    },
  });

  const openCreate = () => {
    createForm.reset({
      name: '', email: '', password: '', confirmPassword: '',
      role: 'citizen', locality: '', upazila: '', isVerified: true,
    });
    setCreateOpen(true);
  };

  const onCreate = async (values) => {
    try {
      await createUser(values).unwrap();
      toast.success(t('User created successfully'));
      setCreateOpen(false);
      setPage(1);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  React.useEffect(() => {
    const timer = setTimeout(() => { setDebounced(search); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const params = { page, limit: 12 };
  if (debounced) params.search = debounced;
  if (role) params.role = role;

  const { data, isLoading, isError, error, refetch } = useGetAdminUsersQuery(params);
  const [updateRole] = useUpdateUserRoleMutation();
  const [updateStatus] = useUpdateUserStatusMutation();
  const users = data?.data || [];
  const meta = data?.meta;

  const changeRole = async (id, nextRole) => {
    try { await updateRole({ id, role: nextRole }).unwrap(); toast.success(t("User role updated")); }
    catch (err) { toast.error(errorMessage(err)); }
  };
  const changeStatus = async (id, isSuspended) => {
    try { await updateStatus({ id, isSuspended }).unwrap(); toast.success(isSuspended ? t("Account suspended") : t("Account reactivated")); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={t('User management')}
        description={t('Manage roles and account status. Authorization is enforced on the server.')}
        icon={Users}
        action={<Button className="rounded-xl" onClick={openCreate}><Plus className="h-4 w-4" />{t('New user')}</Button>}
      />

      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-[1fr_220px] sm:p-5">
          <div className="space-y-2">
            <label className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground" htmlFor="admin-user-search">{t('Search')}</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="admin-user-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search by name or email…')} className="pl-9" />
            </div>
          </div>
          <FilterSelect
            id="admin-role"
            label={t('Role')}
            icon={Users}
            value={role}
            onValueChange={(value) => { setRole(value); setPage(1); }}
            ariaLabel={t('Role filter')}
            options={[
              { value: '', label: t('All roles') },
              { value: 'citizen', label: t('Citizen') },
              { value: 'moderator', label: t('Moderator') },
              { value: 'admin', label: t('Admin') },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        {isLoading ? <TableSkeleton rows={6} columns={5} /> : isError ? (
          <CardContent className="p-5"><ErrorState message={errorMessage(error)} onRetry={() => refetch()} /></CardContent>
        ) : users.length ? (
          <>
            <Table>
              <TableHeader>
                <TableRow><TableHead>{t("User")}</TableHead><TableHead>{t("Role")}</TableHead><TableHead>{t("Status")}</TableHead><TableHead>{t("Joined")}</TableHead><TableHead className="text-right">{t("Actions")}</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9"><AvatarImage src={user.profileImage} alt="" /><AvatarFallback>{getInitials(user.name)}</AvatarFallback></Avatar>
                        <div><p className="text-sm font-medium">{user.name}</p><p className="text-xs text-muted-foreground">{user.email}</p></div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant={user.role === 'admin' ? 'default' : user.role === 'moderator' ? 'info' : 'secondary'} className="capitalize">{user.role}</Badge></TableCell>
                    <TableCell><Badge variant={user.isSuspended ? 'destructive' : 'success'}>{user.isSuspended ? t("Suspended") : t("Active")}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={t("User actions")}><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem disabled={user.role === 'citizen'} onClick={() => changeRole(user.id, 'citizen')}><Users className="h-4 w-4" />{t("Make citizen")}</DropdownMenuItem>
                          <DropdownMenuItem disabled={user.role === 'moderator'} onClick={() => changeRole(user.id, 'moderator')}><ShieldCheck className="h-4 w-4" />{t("Make moderator")}</DropdownMenuItem>
                          <DropdownMenuItem disabled={user.role === 'admin'} onClick={() => changeRole(user.id, 'admin')}><ShieldCheck className="h-4 w-4" />{t("Make admin")}</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {user.isSuspended ? (
                            <DropdownMenuItem onClick={() => changeStatus(user.id, false)}><CheckCircle2 className="h-4 w-4" />{t("Reactivate")}</DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => changeStatus(user.id, true)} className="text-destructive"><Ban className="h-4 w-4" />{t("Suspend")}</DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="border-t p-4"><PaginationControls meta={meta} onPageChange={setPage} /></div>
          </>
        ) : <CardContent className="p-5"><EmptyState icon={Users} title={t("No users found")} description={t("Adjust your search to find a user.")} /></CardContent>}
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t('New user')}</DialogTitle>
            <DialogDescription>{t('Create a new account and assign a role.')}</DialogDescription>
          </DialogHeader>
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(onCreate)} className="space-y-4">
              <FormInput control={createForm.control} name="name" label={t('Full name')} placeholder={t('e.g. Full name')} required />
              <FormInput control={createForm.control} name="email" label={t('Email address')} type="email" placeholder="name@example.com" required />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput control={createForm.control} name="password" label={t('Password')} type="password" required autoComplete="new-password" />
                <FormInput control={createForm.control} name="confirmPassword" label={t('Confirm password')} type="password" required autoComplete="new-password" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormSelect
                  control={createForm.control}
                  name="role"
                  label={t('Role')}
                  options={[
                    { value: 'citizen', label: t('Citizen') },
                    { value: 'moderator', label: t('Moderator') },
                    { value: 'admin', label: t('Admin') },
                  ]}
                />
                <FormSelect
                  control={createForm.control}
                  name="upazila"
                  label={t('Upazila')}
                  placeholder={t('Select upazila')}
                  options={UPZILAS.map((value) => ({ value, label: t(value) }))}
                />
              </div>
              <FormInput control={createForm.control} name="locality" label={t('Locality')} placeholder={t('Your neighbourhood')} />
              <FormSwitch control={createForm.control} name="isVerified" label={t('Verified account')} description={t('Verified accounts can submit reports.')} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>{t('Cancel')}</Button>
                <Button type="submit" disabled={creating}><Plus className="h-4 w-4" />{creating ? t('Creating…') : t('Create user')}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
