// Empty means same origin: the Vite proxy in dev. Set VITE_API_URL when the backend is hosted elsewhere.
export const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export interface Meeting { _id: string; meetingCode: string; date: string }
export interface RegisterResponse { message?: string; guestMode?: boolean; recoveryCode?: string }
export interface Me { name: string; username: string; sessions: number }

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) { super(message); this.status = status }
}

// A body makes it a POST. The token goes in a header so it never appears in a URL.
async function request<T>(path: string, body?: object, token?: string): Promise<T> {
  const res = await fetch(`${API}/api/v1/users/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { ...(body && { 'content-type': 'application/json' }), ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(data?.message ?? 'Server is unreachable', res.status)
  return data as T
}

export const register = (name: string, username: string, password: string) => request<RegisterResponse>('register', { name, username, password })
export const login = (username: string, password: string, remember: boolean) => request<{ token: string; breached?: boolean }>('login', { username, password, remember })
export const resetPassword = (username: string, recoveryCode: string, newPassword: string) => request<{ recoveryCode: string }>('reset_password', { username, recoveryCode, newPassword })
export const newRecoveryCode = (token: string, password: string) => request<{ recoveryCode: string }>('recovery_code', { password }, token)
export const getMe = (token: string) => request<Me>('me', undefined, token)
export const logout = (token: string) => request('logout', {}, token)
export const logoutAll = (token: string) => request('logout_all', {}, token)
export const changePassword = (token: string, password: string, newPassword: string, remember: boolean) => request<{ token: string }>('change_password', { password, newPassword, remember }, token)
export const deleteAccount = (token: string, password: string) => request('delete_account', { password }, token)
export const addToHistory = (token: string, meeting_code: string) => request('add_to_activity', { meeting_code }, token)
export const getHistory = (token: string) => request<Meeting[]>('get_all_activity', undefined, token)
export const clearHistory = (token: string) => request('clear_history', {}, token)

const KEY = 'mytime-token'
// "Keep me signed in" uses localStorage; otherwise the token goes when the tab closes.
export const session = {
  get: () => { try { return sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY) ?? '' } catch { return '' } },
  remembered: () => { try { return !!localStorage.getItem(KEY) } catch { return false } },
  set: (token: string, remember = false) => {
    try {
      sessionStorage.removeItem(KEY)
      localStorage.removeItem(KEY)
      if (token) (remember ? localStorage : sessionStorage).setItem(KEY, token)
    } catch { /* private mode */ }
  },
}
