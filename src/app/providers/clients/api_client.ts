import { supabase } from '../supabase_client';

export class ApiError extends Error {
  public readonly status: number;

  constructor(
    message: string,
    status: number,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ApiRequestOptions extends RequestInit {
  auth?: boolean;
}

function formatErrorDetail(detail: unknown): string | undefined {
  if (typeof detail === "string") return detail;
  if (!Array.isArray(detail)) return undefined;

  const messages = detail.flatMap((item) => {
    if (
      typeof item !== "object" ||
      item === null ||
      !("msg" in item) ||
      typeof item.msg !== "string"
    ) {
      return [];
    }

    const location = "loc" in item && Array.isArray(item.loc)
      ? item.loc.filter(
          (part: unknown): part is string | number =>
            typeof part === "string" || typeof part === "number",
        )
      : [];
    const field = location.join(".");
    return [field ? `${field}: ${item.msg}` : item.msg];
  });

  return messages.length > 0 ? messages.join("; ") : undefined;
}

const baseUrl = (
  import.meta.env.DEV ? '/api' : (import.meta.env.VITE_API_URL ?? '/api')
).replace(/\/$/, '');

async function request<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { auth = true, headers, ...requestOptions } = options;
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has('Accept')) {
    requestHeaders.set('Accept', 'application/json');
  }

  if (requestOptions.body && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (auth) {
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    if (accessToken) {
      requestHeaders.set('Authorization', `Bearer ${accessToken}`);
    }
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...requestOptions,
    headers: requestHeaders,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const body = await response.json() as
        | { message?: unknown; detail?: unknown; error?: unknown }
        | undefined;
      const bodyMessage =
        typeof body?.message === "string" ? body.message : undefined;
      const bodyDetail = formatErrorDetail(body?.detail);
      const bodyError =
        typeof body?.error === "string" ? body.error : undefined;
      message = bodyMessage ?? bodyDetail ?? bodyError ?? message;
    } catch {
      // Keep the HTTP status message when the response has no JSON body.
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

const getRetryDelaysMs = [250, 750];
const retryableGetStatuses = new Set([500, 502, 503, 504]);

async function getWithRetry<T>(
  path: string,
  options?: ApiRequestOptions,
  retryIndex = 0,
): Promise<T> {
  try {
    return await request<T>(path, { ...options, method: 'GET' });
  } catch (error) {
    const retryable =
      error instanceof TypeError ||
      (error instanceof ApiError && retryableGetStatuses.has(error.status));
    const delay = getRetryDelaysMs[retryIndex];

    if (!retryable || delay === undefined) throw error;

    await new Promise((resolve) => setTimeout(resolve, delay));
    return getWithRetry<T>(path, options, retryIndex + 1);
  }
}

export const apiClient = {
  get<T>(path: string, options?: ApiRequestOptions) {
    return getWithRetry<T>(path, options);
  },
  post<T>(path: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(path, {
      ...options,
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },
  put<T>(path: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(path, {
      ...options,
      method: 'PUT',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },
  patch<T>(path: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(path, {
      ...options,
      method: 'PATCH',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },
  delete<T>(path: string, options?: ApiRequestOptions) {
    return request<T>(path, { ...options, method: 'DELETE' });
  },
};