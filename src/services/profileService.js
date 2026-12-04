import { apiRequest } from './api'

export function getProfile() {
  return apiRequest('/profile')
}

export function updateProfile(profile) {
  return apiRequest('/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile)
  })
}
