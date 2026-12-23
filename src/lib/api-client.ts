import { env } from '../config/env';
import { HTTP_HEADERS } from '../constants/index';
import { ApiClientError, NetworkError } from '../errors/index';

export { ApiClientError };

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  requestId?: string;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${env.apiUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const requestId = crypto.randomUUID();

  const headers = new Headers(options.headers);
  if (!headers.has(HTTP_HEADERS.CONTENT_TYPE)) {
    headers.set(HTTP_HEADERS.CONTENT_TYPE, HTTP_HEADERS.APPLICATION_JSON);
  }
  headers.set(HTTP_HEADERS.REQUEST_ID, requestId);

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (error) {
    console.error(`Network request failed for ${url}:`, error);
    throw new NetworkError(undefined, requestId);
  }

  const responseRequestId = response.headers.get(HTTP_HEADERS.REQUEST_ID) || requestId;

  let body: ApiResponse<T> | null = null;
  try {
    body = (await response.json()) as ApiResponse<T>;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const errorMessage = body?.message || `Request failed with status ${response.status}`;
    throw new ApiClientError(errorMessage, response.status, responseRequestId);
  }

  return (body?.data ?? (body as unknown as T)) as T;
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: 'GET' }),
  post: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
    request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),
  put: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
    request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(endpoint: string, options?: RequestInit) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};
