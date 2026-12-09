import { api } from '@/app/api.js';

const toQueryString = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) search.set(key, value);
  });
  const string = search.toString();
  return string ? `?${string}` : '';
};

export const reportsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getReports: builder.query({
      query: (params) => `/reports${toQueryString(params)}`,
      providesTags: (result) => [
        { type: 'Report', id: 'LIST' },
        ...(result?.data || []).map(({ id }) => ({ type: 'Report', id })),
      ],
      keepUnusedDataFor: 60,
    }),
    getReport: builder.query({
      query: (id) => `/reports/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Report', id }],
    }),
    getMyReports: builder.query({
      query: (params) => `/reports/my-reports${toQueryString(params)}`,
      providesTags: ['MyReports'],
    }),
    getNearbyReports: builder.query({
      query: (params) => `/reports/nearby${toQueryString(params)}`,
      providesTags: ['Report'],
    }),
    createReport: builder.mutation({
      query: (formData) => ({ url: '/reports', method: 'POST', body: formData }),
      invalidatesTags: ['Report', 'MyReports', 'Stats'],
    }),
    updateReport: builder.mutation({
      query: ({ id, formData }) => ({ url: `/reports/${id}`, method: 'PATCH', body: formData }),
      invalidatesTags: (_result, _error, arg) => [
        'Report',
        'MyReports',
        { type: 'Report', id: arg.id },
        { type: 'AdminReport', id: arg.id },
      ],
    }),
    updateDraft: builder.mutation({
      query: ({ id, formData }) => ({ url: `/reports/${id}/draft`, method: 'PATCH', body: formData }),
      invalidatesTags: ['MyReports', { type: 'Report', id: 'LIST' }],
    }),
    submitDraft: builder.mutation({
      query: ({ id, payload }) => ({ url: `/reports/${id}/submit`, method: 'POST', body: payload }),
      invalidatesTags: ['Report', 'MyReports', 'Stats'],
    }),
    deleteReport: builder.mutation({
      query: (id) => ({ url: `/reports/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Report', 'MyReports', 'Stats'],
    }),
    reportAbuse: builder.mutation({
      query: ({ id, reason }) => ({ url: `/reports/${id}/abuse`, method: 'POST', body: { reason } }),
    }),
  }),
});

export const {
  useGetReportsQuery,
  useGetReportQuery,
  useGetMyReportsQuery,
  useGetNearbyReportsQuery,
  useCreateReportMutation,
  useUpdateReportMutation,
  useUpdateDraftMutation,
  useSubmitDraftMutation,
  useDeleteReportMutation,
  useReportAbuseMutation,
} = reportsApi;
