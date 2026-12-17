import { API_BASE_URL } from './env'

export interface ProfileInput {
  name: string
  username: string
  password: string
}

export interface ProfileResponse {
  message?: string
  guestMode?: boolean
}

export async function createProfile(profile: ProfileInput): Promise<ProfileResponse> {
  if (!API_BASE_URL) {
    throw new Error('Profile service is not configured. Set VITE_API_URL in the frontend environment.')
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  })
  const result = await response.json().catch(() => ({})) as ProfileResponse

  if (!response.ok) {
    throw new Error(result.message || 'Could not create your profile. Please try again.')
  }

  return result
}