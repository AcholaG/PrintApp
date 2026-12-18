// Client for the Printopia API (/api/v1, documented in AcholaG/Print docs/API.md). Money is in minor units (cents).
import { SERVER } from './config';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public fields?: Record<string, string>) { super(message); }
}

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;
export const setToken = (t: string | null) => { token = t; };
export const getToken = () => token;
/** Called when the server says the token is no longer valid (signed out elsewhere, expired). */
export const setUnauthorizedHandler = (fn: (() => void) | null) => { onUnauthorized = fn; };

type Options = { method?: string; body?: unknown; form?: FormData; signal?: AbortSignal };

export async function api<T = unknown>(path: string, { method = 'GET', body, form, signal }: Options = {}): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  let res: Response;
  try {
    res = await fetch(`${SERVER}/api/v1${path}`, { method, headers, body: form ?? (body !== undefined ? JSON.stringify(body) : undefined), signal });
  } catch {
    throw new ApiError(0, 'offline', 'Can’t reach Printopia. Check your connection and try again.');
  }
  const json = (await res.json().catch(() => null)) as { error?: { code: string; message: string; fields?: Record<string, string> } } | null;
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized?.();
    throw new ApiError(res.status, json?.error?.code ?? 'error', json?.error?.message ?? 'Something went wrong. Try again.', json?.error?.fields);
  }
  return json as T;
}

/** Money in minor units → "KES 1,500" (or with cents when there are any). */
export function money(currency: string, minor: number | null | undefined) {
  if (minor == null) return '—';
  const whole = minor % 100 === 0;
  return `${currency} ${(minor / 100).toLocaleString('en', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}
