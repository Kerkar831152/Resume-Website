import { apiRequest } from './api'

export async function submitContactMessage(message) {
  return apiRequest('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message)
  })
}
