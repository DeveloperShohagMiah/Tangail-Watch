import * as React from 'react';
import { toast } from 'sonner';
import { Search, Users, ShieldCheck, Ban, CheckCircle2, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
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
import { useGetAdminUsersQuery, useUpdateUserRoleMutation, useUpdateUserStatusMutation } from '@/features/admin/adminApi.js';
import { formatDate, getInitials, errorMessage } from '@/lib/utils.js';

import { useLanguage } from '@/hooks/useLanguage.js';
export default function AdminUsersPage() {
  const { t } = useLanguage();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState('');
  const [debounced, setDebounced] = React.useState('');
  const [role, setRole] = React.useState('');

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
      <div><h2 className="text-2xl font-bold tracking-tight">{t("User management")}</h2><p className="mt-1 text-sm text-muted-foreground">{t("Manage roles and account status. Authorization is enforced on the server.")}</p></div>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("Search by name or email…")} className="pl-9" />
          </div>
          <FilterSelect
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
    </div>
  );
}
