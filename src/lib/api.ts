const SERVER_API_URL = (
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:5000'
).replace(/\/+$/, '')

// Server components need an absolute URL. In the browser, API requests go
// through the same-origin Next.js rewrite (/api/*) so auth cookies remain
// first-party and work reliably in every browser.
export const API_URL =
  typeof window === 'undefined' ? SERVER_API_URL : ''

export interface ApiEnvelope<T> {
  success: boolean
  message: string
  data: T
  error?: unknown
  errorSource?: Array<{ path: string; message: string }>
}

export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  headers?: Record<string, string>
  cache?: RequestCache
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      ...(options.body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    credentials: 'include',
    cache: options.cache ?? 'no-store',
  })

  const payload = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? `Request failed with status ${response.status}`,
      response.status,
      payload?.error ?? payload?.errorSource,
    )
  }

  return payload.data
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(
    path: string,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'DELETE' }),
}

export async function uploadFile<T>(
  path: string,
  file: File,
  field = 'image',
): Promise<T> {
  const formData = new FormData()
  formData.append(field, file)

  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
    cache: 'no-store',
  })

  const payload = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? `Upload failed with status ${response.status}`,
      response.status,
      payload?.error ?? payload?.errorSource,
    )
  }

  return payload.data
}

/** Runs a request and returns null instead of throwing (useful in RSC pages). */
export async function safeApi<T>(
  request: () => Promise<T>,
): Promise<T | null> {
  try {
    return await request()
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[api]', error)
    }
    return null
  }
}

export const formatPrice = (value: number) => `৳${value.toFixed(0)}`

export const priceRange = (min: number | null, max: number | null) => {
  if (min == null) return 'Price unavailable'
  if (max == null || max === min) return formatPrice(min)
  return `${formatPrice(min)} – ${formatPrice(max)}`
}
