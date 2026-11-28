import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const rawUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const baseUrl = rawUrl ? `${rawUrl}/api` : '/api';

export const baseQuery = fetchBaseQuery({
  baseUrl,
  credentials: 'include',
  prepareHeaders: (headers) => {
    headers.set('Accept', 'application/json');
    return headers;
  },
});

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: [
    'Report',
    'MyReports',
    'Category',
    'Notification',
    'Stats',
    'User',
    'AdminReport',
    'AdminUser',
  ],
  endpoints: () => ({}),
});
