import { api } from '@/app/api.js';
import { syncCountsOnSettled } from '@/features/notifications/notificationCache.js';

const toQueryString = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) search.set(key, value);
  });
  const string = search.toString();
  return string ? `?${string}` : '';
};

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminStats: builder.query({
      query: () => '/admin/dashboard/stats',
      providesTags: ['Stats', 'AdminReport'],
    }),
    getAdminReports: builder.query({
      query: (params) => `/admin/reports${toQueryString(params)}`,
      providesTags: ['AdminReport'],
    }),
    getAdminReport: builder.query({
      query: (id) => `/admin/reports/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'AdminReport', id }],
    }),
    updateReportStatus: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/reports/${id}/status`, method: 'PATCH', body }),
      invalidatesTags: ['AdminReport', 'Report', 'MyReports', 'Stats', 'Notification'],
    }),
    approveReport: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/reports/${id}/approve`, method: 'PATCH', body }),
      invalidatesTags: ['AdminReport', 'Report', 'MyReports', 'Stats', 'Notification'],
    }),
    rejectReport: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/reports/${id}/reject`, method: 'PATCH', body }),
      invalidatesTags: ['AdminReport', 'Report', 'MyReports', 'Stats', 'Notification'],
    }),
    verifyReport: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/reports/${id}/verify`, method: 'PATCH', body }),
      invalidatesTags: ['AdminReport', 'Report', 'MyReports', 'Stats', 'Notification'],
    }),
    addModerationNote: builder.mutation({
      query: ({ id, note }) => ({ url: `/admin/reports/${id}/note`, method: 'PATCH', body: { note } }),
      invalidatesTags: (_result, _error, arg) => [{ type: 'AdminReport', id: arg.id }],
    }),
    updateAdminReport: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/reports/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['AdminReport', 'Report', 'MyReports', 'Stats'],
    }),
    deleteAdminReport: builder.mutation({
      query: (id) => ({ url: `/admin/reports/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AdminReport', 'Report', 'MyReports', 'Stats'],
    }),
    getAdminUsers: builder.query({
      query: (params) => `/admin/users${toQueryString(params)}`,
      providesTags: ['AdminUser'],
    }),
    createAdminUser: builder.mutation({
      query: (body) => ({ url: '/admin/users', method: 'POST', body }),
      invalidatesTags: ['AdminUser', 'User', 'Stats'],
    }),
    getAdminUser: builder.query({
      query: (id) => `/admin/users/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'AdminUser', id }],
    }),
    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({ url: `/admin/users/${id}/role`, method: 'PATCH', body: { role } }),
      invalidatesTags: ['AdminUser', 'User'],
    }),
    updateUserStatus: builder.mutation({
      query: ({ id, isSuspended }) => ({ url: `/admin/users/${id}/status`, method: 'PATCH', body: { isSuspended } }),
      invalidatesTags: ['AdminUser', 'User'],
    }),
    createCategory: builder.mutation({
      query: (body) => ({ url: '/admin/categories', method: 'POST', body }),
      invalidatesTags: ['Category'],
    }),
    updateCategory: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/categories/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Category'],
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({ url: `/admin/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Category'],
    }),
    getAdminNotifications: builder.query({
      query: (params) => `/admin/notifications${toQueryString(params)}`,
      providesTags: ['Notification'],
    }),
    markAdminNotificationRead: builder.mutation({
      query: (id) => ({ url: `/admin/notifications/${id}/read`, method: 'PATCH' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(true),
    }),
    markAdminNotificationUnread: builder.mutation({
      query: (id) => ({ url: `/admin/notifications/${id}/unread`, method: 'PATCH' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(true),
    }),
    markAllAdminNotificationsRead: builder.mutation({
      query: () => ({ url: '/admin/notifications/read-all', method: 'PATCH' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(true),
    }),
    deleteAdminNotification: builder.mutation({
      query: (id) => ({ url: `/admin/notifications/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(true),
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetAdminReportsQuery,
  useGetAdminReportQuery,
  useUpdateReportStatusMutation,
  useApproveReportMutation,
  useRejectReportMutation,
  useVerifyReportMutation,
  useAddModerationNoteMutation,
  useUpdateAdminReportMutation,
  useDeleteAdminReportMutation,
  useGetAdminUsersQuery,
  useCreateAdminUserMutation,
  useGetAdminUserQuery,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetAdminNotificationsQuery,
  useMarkAdminNotificationReadMutation,
  useMarkAdminNotificationUnreadMutation,
  useMarkAllAdminNotificationsReadMutation,
  useDeleteAdminNotificationMutation,
} = adminApi;
