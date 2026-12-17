export const CAPTURE = typeof location !== 'undefined' && new URLSearchParams(location.search).has('capture')

const configuredApiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '')
export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '')