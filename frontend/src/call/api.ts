// Empty means same origin: the Vite proxy in dev. Set VITE_API_URL when the backend is hosted elsewhere.
export const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export interface Meeting { _id: string; meetingCode: string; date: string }
export interface RegisterResponse { message?: string; guestMode?: boolean }

async function request<T>(path: string, body?: object): Promise<T> {
  const res = await fetch(`${API}/api/v1/users/${path}`, body && {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.message ?? 'Server is unreachable')
  return data as T
}

export const register = (name: string, username: string, password: string) => request<RegisterResponse>('register', { name, username, password })
export const login = (username: string, password: string) => request<{ token: string }>('login', { username, password })
export const addToHistory = (token: string, meeting_code: string) => request('add_to_activity', { token, meeting_code })
export const getHistory = (token: string) => request<Meeting[]>(`get_all_activity?token=${encodeURIComponent(token)}`)

export const session = {
  get: () => { try { return localStorage.getItem('mytime-token') ?? '' } catch { return '' } },
  set: (t: string) => { try { if (t) localStorage.setItem('mytime-token', t); else localStorage.removeItem('mytime-token') } catch { /* private mode */ } },
}
