import { api } from '@/app/api.js';

export const dashboardApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPublicStats: builder.query({
      query: () => '/dashboard/public-stats',
      providesTags: ['Stats'],
    }),
    getMyStats: builder.query({
      query: () => '/dashboard/my-stats',
      providesTags: ['Stats', 'MyReports'],
    }),
  }),
});

export const { useGetPublicStatsQuery, useGetMyStatsQuery } = dashboardApi;
