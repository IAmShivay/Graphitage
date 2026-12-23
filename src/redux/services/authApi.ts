import { baseApi } from './baseApi';
import { API_ROUTES, WORKSPACE_TAGS } from '../../constants/index';
import { User, setCredentials, setToken, setUser, passwordChanged, logout } from '../features/auth/authSlice';
import type { ApiEnvelope } from '../../lib/workspace-types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword?: string;
  newPassword: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<{ user: User; accessToken: string }, LoginRequest>({
      query: (body) => ({ url: API_ROUTES.AUTH_LOGIN, method: 'POST', body }),
      transformResponse: (response: ApiEnvelope<{ user: User; accessToken: string }>) => response.data,
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({ user: data.user, token: data.accessToken }));
        } catch {
          return;
        }
      },
    }),
    refreshSession: builder.mutation<string, void>({
      query: () => ({ url: API_ROUTES.AUTH_REFRESH, method: 'POST' }),
      transformResponse: (response: ApiEnvelope<{ accessToken: string }>) => response.data.accessToken,
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setToken(data));
        } catch {
          dispatch(logout());
        }
      },
    }),
    logoutUser: builder.mutation<void, void>({
      query: () => ({ url: API_ROUTES.AUTH_LOGOUT, method: 'POST' }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(logout());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
    getMe: builder.query<User, void>({
      query: () => ({ url: API_ROUTES.AUTH_ME }),
      transformResponse: (response: ApiEnvelope<User>) => response.data,
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data));
        } catch {
          return;
        }
      },
      providesTags: [WORKSPACE_TAGS.USER],
    }),
    changePassword: builder.mutation<void, ChangePasswordRequest>({
      query: (body) => ({ url: API_ROUTES.AUTH_PASSWORD, method: 'PATCH', body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(passwordChanged());
        } catch {
          return;
        }
      },
    }),
  }),
  overrideExisting: false,
});

export const {
  useLoginMutation,
  useRefreshSessionMutation,
  useLogoutUserMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useChangePasswordMutation,
} = authApi;
