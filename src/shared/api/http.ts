/**
 * Fetch wrapper tipis untuk server state (backend mintools-api).
 * Fitur inti Fakturin TIDAK memakai ini: invoice berjalan penuh di browser.
 */

export const DEFAULT_API_URL = 'http://127.0.0.1:8080';

/** NEXT_PUBLIC_API_URL dibaca saat runtime; default ke API lokal. */
export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL;
  const trimmed = typeof raw === 'string' ? raw.trim().replace(/\/+$/, '') : '';
  return trimmed || DEFAULT_API_URL;
}

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, 'body' | 'headers'> {
  headers?: HeadersInit;
  /** Di-JSON-kan otomatis dan diberi Content-Type application/json. */
  body?: unknown;
  /** Body mentah (FormData/Blob/string) bila tidak ingin di-JSON-kan. */
  rawBody?: BodyInit;
}

function errorMessage(payload: unknown, status: number): string {
  if (typeof payload === 'object' && payload !== null && 'message' in payload) {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  if (typeof payload === 'string' && payload.trim()) return payload;
  return `Permintaan gagal (HTTP ${status}).`;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, rawBody, headers, ...rest } = options;
  const normalizedPath = path.replace(/^\/+/, '');
  const isAbsolute = /^https?:\/\//i.test(path);
  const url = isAbsolute ? path : `${getApiBaseUrl()}/${normalizedPath}`;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Accept')) requestHeaders.set('Accept', 'application/json');
  const hasJsonBody = body !== undefined;
  if (hasJsonBody && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  const init: RequestInit = {
    ...rest,
    headers: requestHeaders,
  };
  if (hasJsonBody) init.body = JSON.stringify(body);
  else if (rawBody !== undefined) init.body = rawBody;

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    // AbortError diteruskan apa adanya agar TanStack Query bisa mengabaikannya.
    if ((error as { name?: string } | null)?.name === 'AbortError') throw error;
    throw new ApiError('Tidak dapat terhubung ke server mintools.', 0, null);
  }

  const contentType = response.headers.get('content-type') ?? '';
  let payload: unknown = null;
  if (response.status !== 204) {
    if (contentType.includes('application/json')) {
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
    } else {
      const text = await response.text();
      payload = text || null;
    }
  }

  if (!response.ok) {
    throw new ApiError(errorMessage(payload, response.status), response.status, payload);
  }

  return payload as T;
}
