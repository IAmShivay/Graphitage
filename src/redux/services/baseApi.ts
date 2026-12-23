import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { env } from '../../config/env';
import { API_ROUTES, HTTP_HEADERS, HTTP_STATUS, WORKSPACE_TAGS } from '../../constants/index';
import { setToken, logout } from '../features/auth/authSlice';
import type { RootState } from '../store';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiUrl,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set(HTTP_HEADERS.AUTHORIZATION, `${HTTP_HEADERS.BEARER_PREFIX}${token}`);
    if (!headers.has(HTTP_HEADERS.REQUEST_ID)) headers.set(HTTP_HEADERS.REQUEST_ID, crypto.randomUUID());
    return headers;
  },
});

let refreshPromise: Promise<string | null> | null = null;

export function refreshAccessToken(api: Parameters<BaseQueryFn>[1], extraOptions: object) {
  refreshPromise ??= (async () => {
    try {
      const result = await rawBaseQuery({ url: API_ROUTES.AUTH_REFRESH, method: 'POST' }, api, extraOptions);
      const token = (result.data as { data?: { accessToken?: string } } | undefined)?.data?.accessToken ?? null;
      if (token) api.dispatch(setToken(token));
      else api.dispatch(logout());
      return token;
    } catch {
      api.dispatch(logout());
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const url = typeof args === 'string' ? args : args.url;

  if (result.error?.status === HTTP_STATUS.UNAUTHORIZED && url !== API_ROUTES.AUTH_REFRESH && url !== API_ROUTES.AUTH_LOGIN) {
    const token = await refreshAccessToken(api, extraOptions);
    if (token) result = await rawBaseQuery(args, api, extraOptions);
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: Object.values(WORKSPACE_TAGS),
  endpoints: () => ({}),
});
