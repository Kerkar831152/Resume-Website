import { apiRequest } from './api'

function getAchievementList(data) {
  const achievements = Array.isArray(data) ? data : data?.achievements
  if (!Array.isArray(achievements)) {
    throw new Error('The achievements API returned an unexpected response.')
  }
  return achievements
}

export async function getAchievements() {
  return getAchievementList(await apiRequest('/achievements'))
}

export async function getManageAchievements() {
  return getAchievementList(await apiRequest('/achievements/manage'))
}

export async function createAchievement(achievement) {
  return apiRequest('/achievements', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(achievement)
  })
}

export async function updateAchievement(id, achievement) {
  return apiRequest(`/achievements/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(achievement)
  })
}

export async function deleteAchievement(id) {
  return apiRequest(`/achievements/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
