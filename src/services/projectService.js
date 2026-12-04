import { apiRequest } from './api'

export async function getProjects() {
  const data = await apiRequest('/projects')
  const projects = Array.isArray(data) ? data : data?.projects
  if (!Array.isArray(projects)) {
    throw new Error('The projects API returned an unexpected response.')
  }
  return projects
}

export async function getManageProjects() {
  const data = await apiRequest('/projects/manage')
  const projects = Array.isArray(data) ? data : data?.projects
  if (!Array.isArray(projects)) {
    throw new Error('The project management API returned an unexpected response.')
  }
  return projects
}

export async function createProject(project) {
  return apiRequest('/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project)
  })
}

export async function updateProject(id, project) {
  return apiRequest(`/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project)
  })
}

export async function deleteProject(id) {
  return apiRequest(`/projects/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
