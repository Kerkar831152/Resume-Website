import { apiRequest } from './api'

export async function loginAdmin(email, password) {
  return apiRequest('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
}

export function getAdminSession() {
  return apiRequest('/auth/session')
}

export function logoutAdmin() {
  localStorage.removeItem('token')
  window.dispatchEvent(new Event('auth:expired'))
}
