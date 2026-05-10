const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000') + '/api/v1';

const TOKEN_KEY = 'hufeder_admin_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t: string | null) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  body: any;
  constructor(status: number, body: any) {
    super(body?.error || `HTTP ${status}`);
    this.status = status;
    this.body = body;
  }
}

async function request<T = any>(method: string, path: string, body?: any): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  let data: any = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

export const api = {
  get:    <T = any>(p: string)            => request<T>('GET', p),
  post:   <T = any>(p: string, b?: any)   => request<T>('POST', p, b),
  patch:  <T = any>(p: string, b?: any)   => request<T>('PATCH', p, b),
  delete: <T = any>(p: string)            => request<T>('DELETE', p),
};
