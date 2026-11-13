import { apiRequest } from './api'

export async function loginAdmin(email, password) {
  return apiRequest('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
}
