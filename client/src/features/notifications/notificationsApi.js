import { api } from '@/app/api.js';
import { syncCountsOnSettled } from './notificationCache.js';

export const notificationsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
      query: (params = {}) => {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value !== '' && value !== null && value !== undefined) search.set(key, value);
        });
        const string = search.toString();
        return `/notifications${string ? `?${string}` : ''}`;
      },
      providesTags: ['Notification'],
    }),
    markNotificationRead: builder.mutation({
      query: (id) => ({ url: `/notifications/${id}/read`, method: 'PATCH' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(),
    }),
    markNotificationUnread: builder.mutation({
      query: (id) => ({ url: `/notifications/${id}/unread`, method: 'PATCH' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(),
    }),
    markAllNotificationsRead: builder.mutation({
      query: () => ({ url: '/notifications/read-all', method: 'PATCH' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(),
    }),
    deleteNotification: builder.mutation({
      query: (id) => ({ url: `/notifications/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(),
    }),
    deleteAllReadNotifications: builder.mutation({
      query: () => ({ url: '/notifications/read', method: 'DELETE' }),
      invalidatesTags: ['Notification'],
      onQueryStarted: syncCountsOnSettled(),
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkNotificationUnreadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationMutation,
  useDeleteAllReadNotificationsMutation,
} = notificationsApi;
