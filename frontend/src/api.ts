import type { User } from './types';

export interface Session { token: string; user: User }

const KEY = 'session';
export const loadSession = (): Session | null => JSON.parse(localStorage.getItem(KEY) ?? 'null');
export const saveSession = (s: Session | null) =>
  s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY);

/** The one place that talks to the backend: adds the token and turns failures into Errors. */
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = loadSession()?.token;
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired token: clear it and go back to the login screen.
    if (res.status === 401 && token) {
      saveSession(null);
      location.assign('/');
    }
    throw new Error(data.error ?? 'Could not reach the server');
  }
  return data as T;
}
