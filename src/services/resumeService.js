import { apiRequest, apiUrl } from './api'

export const initialResume = {
  downloadUrl: '/Vithal_Kerkar_Resume.pdf',
  filename: 'Vithal_Kerkar_Resume.pdf',
  source: 'bundled'
}

export function getResumeDownloadUrl(resume) {
  return resume.source === 'bundled' ? resume.downloadUrl : apiUrl(resume.downloadUrl)
}

export async function getResume() {
  try {
    return await apiRequest('/resume')
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

export function uploadResume(file) {
  return apiRequest('/resume', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/pdf' },
    body: file
  })
}

export function deleteResume() {
  return apiRequest('/resume', { method: 'DELETE' })
}
