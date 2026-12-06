export interface AuthUser {
  id: string;
  name: string;
  email: string;
  locality: string;
}

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:5000').replace(/\/+$/, '');

async function request<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}/api/auth${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'include',
    headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'Unable to complete that request. Please try again.');
  }
  return data as T;
}

export const authApi = {
  me: () => request<{ user: AuthUser | null }>('/me'),
  login: (email: string, password: string) => request<{ user: AuthUser }>('/login', { email, password }),
  register: (name: string, email: string, password: string, locality: string) =>
    request<{ user: AuthUser }>('/register', { name, email, password, locality }),
  logout: () => request<{ ok: boolean }>('/logout', {}),
  forgotPassword: (email: string) => request<{ ok: boolean; message: string }>('/forgot-password', { email }),
  resetPassword: (token: string, password: string) => request<{ ok: boolean; message: string }>('/reset-password', { token, password }),
};
