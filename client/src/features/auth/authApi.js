import { api } from '@/app/api.js';
import { setUser, logoutStarted, clearUser } from './authSlice.js';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data.user));
        } catch {
          /* surfaced by the form */
        }
      },
    }),
    login: builder.mutation({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data.user));
        } catch {
          /* surfaced by the form */
        }
      },
    }),
    logout: builder.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        // Ignore any in-flight /auth/me response until the cookie is cleared.
        dispatch(logoutStarted());
        try {
          await queryFulfilled;
        } catch {
          /* local logout still succeeds */
        }
        dispatch(clearUser());
        dispatch(api.util.resetApiState());
      },
    }),
    forgotPassword: builder.mutation({
      query: (email) => ({ url: '/auth/forgot-password', method: 'POST', body: { email } }),
    }),
    resetPassword: builder.mutation({
      query: ({ token, password }) => ({ url: '/auth/reset-password', method: 'POST', body: { token, password } }),
    }),
    me: builder.query({
      query: () => '/auth/me',
      async onQueryStarted(_arg, { dispatch, getState, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (!getState().auth.isLoggingOut) dispatch(setUser(data.data.user));
        } catch {
          if (!getState().auth.isLoggingOut) dispatch(clearUser());
        }
      },
      providesTags: ['User'],
    }),
    updateProfile: builder.mutation({
      query: (body) => ({ url: '/users/me/profile', method: 'PATCH', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data.user));
        } catch {
          /* surfaced by the form */
        }
      },
      invalidatesTags: ['User'],
    }),
    changePassword: builder.mutation({
      query: (body) => ({ url: '/users/me/password', method: 'PATCH', body }),
    }),
    updateAvatar: builder.mutation({
      query: (formData) => ({ url: '/users/me/avatar', method: 'PATCH', body: formData }),
      invalidatesTags: ['User'],
    }),
    deleteAccount: builder.mutation({
      query: () => ({ url: '/users/me', method: 'DELETE' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(clearUser());
          dispatch(api.util.resetApiState());
        } catch {
          /* surfaced by the form */
        }
      },
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useMeQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useUpdateAvatarMutation,
  useDeleteAccountMutation,
} = authApi;
