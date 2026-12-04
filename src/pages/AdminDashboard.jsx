import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle'
import {
  createAchievement,
  deleteAchievement,
  getManageAchievements,
  updateAchievement
} from '../services/achievementService'
import {
  createProject,
  deleteProject,
  getManageProjects,
  updateProject
} from '../services/projectService'
import { updateProfile } from '../services/profileService'
import { deleteResume, getResumeDownloadUrl, uploadResume } from '../services/resumeService'
import { useProfile } from '../contexts/useProfile'
import { logoutAdmin } from '../services/authService'

const navigation = [
  { id: 'overview', label: 'Overview', icon: '◫' },
  { id: 'projects', label: 'Projects', icon: '◇' },
  { id: 'achievements', label: 'Achievements', icon: '✳' },
  { id: 'profile', label: 'Profile & content', icon: '◎' },
  { id: 'resume', label: 'Resume', icon: '↓' }
]

const emptyProject = {
  title: '',
  description: '',
  technologies: '',
  category: 'Web Development',
  featured: false,
  githubUrl: '',
  liveUrl: '',
  image: '',
  published: true
}

const emptyAchievement = {
  title: '',
  type: '',
  issuer: '',
  date: '',
  description: '',
  proofUrl: '',
  image: '',
  published: true
}

const maxResumeSize = 5 * 1024 * 1024

function getId(item) {
  return item._id || item.id
}

function getProfileFormValues(profile) {
  return {
    displayName: profile.displayName || '',
    role: profile.role || '',
    institution: profile.institution || '',
    location: profile.location || '',
    heroKicker: profile.heroKicker || '',
    heroSummary: profile.heroSummary || '',
    aboutIntro: profile.aboutIntro || '',
    aboutHighlights: (profile.aboutHighlights || [])
      .map((item) => [item.label, item.heading, item.description].join('|'))
      .join('\n'),
    focusAreas: (profile.focusAreas || []).join('\n'),
    skills: (profile.skills || []).map((group) => `${group.title}|${group.items.join(', ')}`).join('\n'),
    education: (profile.education || [])
      .map((item) => [item.period, item.title, item.place, item.detail].join('|'))
      .join('\n'),
    experience: (profile.experience || [])
      .map((item) => [item.period, item.title, item.organization, item.description].join('|'))
      .join('\n'),
    githubUrl: profile.githubUrl || '',
    linkedInUrl: profile.linkedInUrl || '',
    contactEmail: profile.contactEmail || ''
  }
}

function parseRows(value) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    .map((line) => line.split('|').map((field) => field.trim()))
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : 'request failed'
}

function AdminDashboard() {
  const navigate = useNavigate()
  const { profile, refreshProfile, refreshResume, resume, profileError, resumeError } = useProfile()
  const [activeView, setActiveView] = useState('overview')
  const [projects, setProjects] = useState([])
  const [achievements, setAchievements] = useState([])
  const [projectStatus, setProjectStatus] = useState('loading')
  const [achievementStatus, setAchievementStatus] = useState('loading')
  const [projectError, setProjectError] = useState('')
  const [achievementError, setAchievementError] = useState('')
  const [notice, setNotice] = useState(null)
  const [projectForm, setProjectForm] = useState(null)
  const [achievementForm, setAchievementForm] = useState(null)
  const [profileForm, setProfileForm] = useState(null)
  const [resumeFile, setResumeFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const resumeFormRef = useRef(null)

  const loadDashboard = useCallback(async () => {
    const [projectResult, achievementResult] = await Promise.allSettled([
      getManageProjects(),
      getManageAchievements()
    ])

    if (projectResult.status === 'fulfilled') {
      setProjects(projectResult.value)
      setProjectStatus('ready')
      setProjectError('')
    } else {
      setProjectStatus('error')
      setProjectError(`Projects API unavailable: ${getErrorMessage(projectResult.reason)}`)
    }

    if (achievementResult.status === 'fulfilled') {
      setAchievements(achievementResult.value)
      setAchievementStatus('ready')
      setAchievementError('')
    } else {
      setAchievementStatus('error')
      setAchievementError(`Achievements API unavailable: ${getErrorMessage(achievementResult.reason)}`)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) loadDashboard()
    })
    return () => {
      cancelled = true
    }
  }, [loadDashboard])

  function handleLogout() {
    logoutAdmin()
    navigate('/admin/login')
  }

  function startProjectEdit(project) {
    setNotice(null)
    setProjectForm({
      id: getId(project),
      values: {
        title: project.title || '',
        description: project.description || '',
        technologies: Array.isArray(project.technologies) ? project.technologies.join(', ') : '',
        category: project.category || 'Web Development',
        featured: Boolean(project.featured),
        githubUrl: project.githubUrl || project.github || '',
        liveUrl: project.liveUrl || project.liveDemo || '',
        image: project.image || '',
        published: project.published !== false
      }
    })
  }

  async function saveProject(event) {
    event.preventDefault()
    const { id, values } = projectForm
    const project = {
      title: values.title.trim(),
      description: values.description.trim(),
      technologies: values.technologies.split(',').map((item) => item.trim()).filter(Boolean),
      category: values.category,
      featured: values.featured,
      published: values.published,
      githubUrl: values.githubUrl.trim(),
      liveUrl: values.liveUrl.trim(),
      image: values.image.trim()
    }

    setSaving(true)
    setNotice(null)
    try {
      if (id) await updateProject(id, project)
      else await createProject(project)
      setProjectForm(null)
      await loadDashboard()
      setNotice({ type: 'success', text: `Project ${id ? 'updated' : 'created'} successfully.` })
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'The project could not be saved.' })
    } finally {
      setSaving(false)
    }
  }

  async function removeProject(project) {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return

    setNotice(null)
    try {
      await deleteProject(getId(project))
      await loadDashboard()
      setNotice({ type: 'success', text: 'Project deleted.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'The project could not be deleted.' })
    }
  }

  function startAchievementEdit(achievement) {
    setNotice(null)
    setAchievementForm({
      id: getId(achievement),
      values: {
        title: achievement.title || '',
        type: achievement.type || '',
        issuer: achievement.issuer || '',
        date: achievement.date ? achievement.date.slice(0, 10) : '',
        description: achievement.description || '',
        proofUrl: achievement.proofUrl || '',
        image: achievement.image || '',
        published: achievement.published !== false
      }
    })
  }

  async function saveAchievement(event) {
    event.preventDefault()
    const { id, values } = achievementForm
    const achievement = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
    )

    setSaving(true)
    setNotice(null)
    try {
      if (id) await updateAchievement(id, achievement)
      else await createAchievement(achievement)
      setAchievementForm(null)
      await loadDashboard()
      setNotice({ type: 'success', text: `Achievement ${id ? 'updated' : 'created'} successfully.` })
    } catch (error) {
      setNotice({
        type: 'error',
        text: error.message || 'The achievements API is unavailable; nothing was saved.'
      })
    } finally {
      setSaving(false)
    }
  }

  async function removeAchievement(achievement) {
    if (!window.confirm(`Delete "${achievement.title}"? This cannot be undone.`)) return

    setNotice(null)
    try {
      await deleteAchievement(getId(achievement))
      await loadDashboard()
      setNotice({ type: 'success', text: 'Achievement deleted.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'The achievement could not be deleted.' })
    }
  }

  function updateProfileField(field, value) {
    setProfileForm((current) => ({
      ...getProfileFormValues(profile),
      ...current,
      [field]: value
    }))
  }

  async function saveProfile(event) {
    event.preventDefault()
    const values = profileForm ?? getProfileFormValues(profile)
    const updatedProfile = {
      displayName: values.displayName.trim(),
      role: values.role.trim(),
      institution: values.institution.trim(),
      location: values.location.trim(),
      heroKicker: values.heroKicker.trim(),
      heroSummary: values.heroSummary.trim(),
      aboutIntro: values.aboutIntro.trim(),
      aboutHighlights: parseRows(values.aboutHighlights).map(([label, heading, ...description]) => ({
        label: label || '',
        heading: heading || '',
        description: description.join('|')
      })),
      focusAreas: values.focusAreas.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
      skills: parseRows(values.skills).map(([title, items]) => ({
        title: title || '',
        items: (items || '').split(',').map((item) => item.trim()).filter(Boolean)
      })),
      education: parseRows(values.education).map(([period, title, place, ...detail]) => ({
        period: period || '',
        title: title || '',
        place: place || '',
        detail: detail.join('|')
      })),
      experience: parseRows(values.experience).map(([period, title, organization, ...description]) => ({
        period: period || '',
        title: title || '',
        organization: organization || '',
        description: description.join('|')
      })),
      githubUrl: values.githubUrl.trim(),
      linkedInUrl: values.linkedInUrl.trim(),
      contactEmail: values.contactEmail.trim()
    }

    setSaving(true)
    setNotice(null)
    try {
      await updateProfile(updatedProfile)
      await refreshProfile()
      setProfileForm(null)
      setNotice({ type: 'success', text: 'Public profile saved.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'The public profile could not be saved.' })
    } finally {
      setSaving(false)
    }
  }

  async function saveResume(event) {
    event.preventDefault()
    if (!resumeFile) {
      setNotice({ type: 'error', text: 'Choose a PDF file before uploading.' })
      return
    }
    if (
      !resumeFile.name.toLowerCase().endsWith('.pdf') ||
      (resumeFile.type && resumeFile.type !== 'application/pdf')
    ) {
      setNotice({ type: 'error', text: 'Choose a valid PDF file.' })
      return
    }
    if (resumeFile.size > maxResumeSize) {
      setNotice({ type: 'error', text: 'The PDF must be 5 MB or smaller.' })
      return
    }
    if (resume && !window.confirm(`Replace ${resume.filename} with the selected PDF?`)) return

    setSaving(true)
    setNotice(null)
    try {
      await uploadResume(resumeFile)
      await refreshResume()
      setResumeFile(null)
      resumeFormRef.current?.reset()
      setNotice({ type: 'success', text: 'Resume published successfully.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'The resume could not be uploaded.' })
    } finally {
      setSaving(false)
    }
  }

  async function removeResume() {
    if (!window.confirm('Delete the currently published resume?')) return

    setSaving(true)
    setNotice(null)
    try {
      await deleteResume()
      await refreshResume()
      setNotice({ type: 'success', text: 'Published resume deleted.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message || 'The resume could not be deleted.' })
    } finally {
      setSaving(false)
    }
  }

  const profileValues = profileForm ?? getProfileFormValues(profile)
  const publishedCount = projectStatus === 'ready' && achievementStatus === 'ready'
    ? projects.filter((project) => project.published !== false).length +
      achievements.filter((achievement) => achievement.published !== false).length
    : null
  const recentUpdates = [
    ...projects.map((item) => ({ ...item, contentType: 'Project' })),
    ...achievements.map((item) => ({ ...item, contentType: 'Achievement' }))
  ]
    .sort((first, second) => new Date(second.updatedAt || second.createdAt || 0) - new Date(first.updatedAt || first.createdAt || 0))
    .slice(0, 5)

  function renderProjectForm() {
    if (!projectForm) return null

    const { id, values } = projectForm
    return (
      <form className="admin-form" onSubmit={saveProject}>
        <div className="admin-form-heading">
          <div>
            <p className="eyebrow">{id ? 'Update portfolio' : 'Add to portfolio'}</p>
            <h3>{id ? 'Edit project' : 'New project'}</h3>
          </div>
          <button type="button" className="icon-button" onClick={() => setProjectForm(null)} aria-label="Close project form">
            ×
          </button>
        </div>

        <div className="form-grid">
          <label>
            Project name
            <input
              required
              maxLength="100"
              value={values.title}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, title: event.target.value }
              }))}
            />
          </label>
          <label className="form-span-2">
            Description
            <textarea
              required
              rows="4"
              maxLength="1500"
              value={values.description}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, description: event.target.value }
              }))}
            />
          </label>
          <label className="form-span-2">
            Technologies
            <input
              required
              value={values.technologies}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, technologies: event.target.value }
              }))}
              placeholder="React, FastAPI, MongoDB"
            />
            <small>Separate technologies with commas.</small>
          </label>
          <label>
            Project category
            <select
              value={values.category}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, category: event.target.value }
              }))}
            >
              <option>Web Development</option>
              <option>Mobile Applications</option>
              <option>Hardware / IoT</option>
            </select>
          </label>
          <label className="admin-featured-toggle">
            <span>Featured project</span>
            <input
              type="checkbox"
              checked={values.featured}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, featured: event.target.checked }
              }))}
            />
          </label>
          <label className="admin-featured-toggle">
            <span>Published publicly</span>
            <input
              type="checkbox"
              checked={values.published}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, published: event.target.checked }
              }))}
            />
          </label>
          <label>
            GitHub URL
            <input
              type="url"
              value={values.githubUrl}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, githubUrl: event.target.value }
              }))}
              placeholder="https://github.com/..."
            />
          </label>
          <label>
            Live demo URL
            <input
              type="url"
              value={values.liveUrl}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, liveUrl: event.target.value }
              }))}
              placeholder="https://..."
            />
          </label>
          <label className="form-span-2">
            Image URL
            <input
              type="url"
              value={values.image}
              onChange={(event) => setProjectForm((current) => ({
                ...current,
                values: { ...current.values, image: event.target.value }
              }))}
              placeholder="https://..."
            />
            <small>Project image uploads need a storage endpoint; this form saves a URL only.</small>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={saving}>
            {saving ? 'Saving…' : id ? 'Save changes' : 'Create project'}
          </button>
          <button type="button" className="button button-quiet" onClick={() => setProjectForm(null)}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  function renderAchievementForm() {
    if (!achievementForm) return null

    const { id, values } = achievementForm
    return (
      <form className="admin-form" onSubmit={saveAchievement}>
        <div className="admin-form-heading">
          <div>
            <p className="eyebrow">{id ? 'Update milestone' : 'Add a verified item'}</p>
            <h3>{id ? 'Edit achievement' : 'New achievement'}</h3>
          </div>
          <button type="button" className="icon-button" onClick={() => setAchievementForm(null)} aria-label="Close achievement form">
            ×
          </button>
        </div>
        <div className="form-grid">
          {[
            ['title', 'Title'],
            ['type', 'Type'],
            ['issuer', 'Issuer']
          ].map(([field, label]) => (
            <label key={field}>
              {label}
              <input
                required={field === 'title'}
                maxLength="120"
                value={values[field]}
                onChange={(event) => setAchievementForm((current) => ({
                  ...current,
                  values: { ...current.values, [field]: event.target.value }
                }))}
              />
            </label>
          ))}
          <label>
            Date
            <input
              type="date"
              value={values.date}
              onChange={(event) => setAchievementForm((current) => ({
                ...current,
                values: { ...current.values, date: event.target.value }
              }))}
            />
          </label>
          <label className="form-span-2">
            Description
            <textarea
              rows="3"
              maxLength="1200"
              value={values.description}
              onChange={(event) => setAchievementForm((current) => ({
                ...current,
                values: { ...current.values, description: event.target.value }
              }))}
            />
          </label>
          <label>
            Credential URL
            <input
              type="url"
              value={values.proofUrl}
              onChange={(event) => setAchievementForm((current) => ({
                ...current,
                values: { ...current.values, proofUrl: event.target.value }
              }))}
              placeholder="https://..."
            />
          </label>
          <label>
            Image URL
            <input
              type="url"
              value={values.image}
              onChange={(event) => setAchievementForm((current) => ({
                ...current,
                values: { ...current.values, image: event.target.value }
              }))}
              placeholder="https://..."
            />
          </label>
          <label className="admin-featured-toggle form-span-2">
            <span>Published publicly</span>
            <input
              type="checkbox"
              checked={values.published}
              onChange={(event) => setAchievementForm((current) => ({
                ...current,
                values: { ...current.values, published: event.target.checked }
              }))}
            />
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={saving}>
            {saving ? 'Saving…' : id ? 'Save changes' : 'Create achievement'}
          </button>
          <button type="button" className="button button-quiet" onClick={() => setAchievementForm(null)}>
            Cancel
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/">
          <span className="brand-mark">VK</span>
          <span>
            <strong>{profile.displayName}</strong>
            <small>Portfolio admin</small>
          </span>
        </Link>

        <nav className="admin-nav" aria-label="Admin sections">
          <span className="admin-nav-label">WORKSPACE</span>
          {navigation.map((item) => (
            <button
              key={item.id}
              type="button"
              className={activeView === item.id ? 'nav-selected' : ''}
              aria-current={activeView === item.id ? 'page' : undefined}
              onClick={() => {
                setActiveView(item.id)
                setNotice(null)
              }}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <p>Signed in as administrator</p>
          <button type="button" className="admin-logout" onClick={handleLogout}>Log out</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="eyebrow">Private workspace</p>
            <h1>{navigation.find((item) => item.id === activeView)?.label}</h1>
          </div>
          <div className="admin-header-actions">
            <Link className="admin-public-link" to="/">View portfolio <span aria-hidden="true">↗</span></Link>
            <ThemeToggle />
          </div>
        </header>

        {notice && (
          <div className={`admin-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">×</button>
          </div>
        )}

        {activeView === 'overview' && (
          <>
            <section className="admin-stats" aria-label="Portfolio overview">
              <article className="stat-card">
                <span>Projects</span>
                <strong>{projectStatus === 'ready' ? projects.length : '—'}</strong>
                <small>{projectStatus === 'error' ? 'Unavailable from API' : 'In your portfolio'}</small>
              </article>
              <article className="stat-card">
                <span>Achievements</span>
                <strong>{achievementStatus === 'ready' ? achievements.length : '—'}</strong>
                <small>{achievementStatus === 'error' ? 'API not connected' : 'Published milestones'}</small>
              </article>
              <article className="stat-card">
                <span>Published items</span>
                <strong>{publishedCount ?? '—'}</strong>
                <small>{publishedCount === null ? 'Waiting for content APIs' : 'Visible on the public portfolio'}</small>
              </article>
            </section>

            <section className="admin-panel overview-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Latest entries</p>
                  <h2>Recent projects</h2>
                </div>
                <button type="button" className="text-button" onClick={() => setActiveView('projects')}>Manage projects</button>
              </div>
              {projectStatus === 'loading' && <p className="empty-state">Loading project data…</p>}
              {projectStatus === 'error' && (
                <div className="empty-state error-state">
                  <p>{projectError}</p>
                  <button type="button" className="text-button" onClick={loadDashboard}>Retry</button>
                </div>
              )}
              {projectStatus === 'ready' && projects.length === 0 && (
                <p className="empty-state">No projects yet. Add a real project when it’s ready to share.</p>
              )}
              {projectStatus === 'ready' && projects.length > 0 && (
                <div className="overview-project-list">
                  {projects.slice(0, 4).map((project) => (
                    <div className="overview-project-row" key={getId(project) || project.title}>
                      <span className="overview-project-icon" aria-hidden="true">↗</span>
                      <div><strong>{project.title}</strong><small>{project.category || 'Project'}</small></div>
                      <button type="button" onClick={() => {
                        setActiveView('projects')
                        startProjectEdit(project)
                      }}>Edit</button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="admin-panel activity-panel">
              <div className="panel-header">
                <div><p className="eyebrow">Activity</p><h2>Recent changes</h2></div>
              </div>
              {recentUpdates.length === 0 && (
                <p className="empty-state">No content updates are available yet.</p>
              )}
              {recentUpdates.length > 0 && (
                <div className="overview-project-list">
                  {recentUpdates.map((item, index) => {
                    const timestamp = item.updatedAt || item.createdAt
                    const date = timestamp && !Number.isNaN(Date.parse(timestamp))
                      ? new Date(timestamp).toLocaleDateString()
                      : 'Date unavailable'
                    return (
                      <div className="overview-project-row" key={`${item.contentType}-${getId(item) || item.title}-${index}`}>
                        <span className="overview-project-icon" aria-hidden="true">↗</span>
                        <div><strong>{item.title}</strong><small>{item.contentType} · {date}</small></div>
                        <button type="button" onClick={() => setActiveView(item.contentType === 'Project' ? 'projects' : 'achievements')}>
                          Manage
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {activeView === 'projects' && (
          <section className="admin-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Portfolio content</p>
                <h2>Projects</h2>
              </div>
              <button
                type="button"
                className="button button-primary small-button"
                onClick={() => {
                  setNotice(null)
                  setProjectForm({ id: null, values: { ...emptyProject } })
                }}
              >
                + Add project
              </button>
            </div>
            <p className="integration-note">
              Project categories, featured status, and publication state are saved with each project. Images are managed by URL.
            </p>
            {renderProjectForm()}
            {projectStatus === 'loading' && <p className="empty-state">Loading projects…</p>}
            {projectStatus === 'error' && (
              <div className="empty-state error-state">
                <p>{projectError}</p>
                <button type="button" className="text-button" onClick={loadDashboard}>Try again</button>
              </div>
            )}
            {projectStatus === 'ready' && projects.length === 0 && (
              <p className="empty-state">No projects yet. Add a real project to populate the public portfolio.</p>
            )}
            {projectStatus === 'ready' && projects.length > 0 && (
              <div className="project-list">
                {projects.map((project) => (
                  <article key={getId(project) || project.title} className="admin-project-card">
                    {project.image && <img src={project.image} alt="" className="admin-project-image" />}
                    <div className="admin-project-content">
                      <div className="project-header-row">
                        <div>
                          <h3>{project.title}</h3>
                          <span className="project-pill">{project.category || 'Project'}</span>
                          {project.published === false && <span className="project-pill muted-pill">Draft</span>}
                        </div>
                      </div>
                      <p>{project.description}</p>
                      <div className="tech-list compact-list">
                        {(Array.isArray(project.technologies) ? project.technologies : []).map((technology) => (
                          <span key={`${getId(project)}-${technology}`}>{technology}</span>
                        ))}
                      </div>
                      <div className="admin-project-actions">
                        <button type="button" className="button button-quiet small-button" onClick={() => startProjectEdit(project)}>Edit</button>
                        <button type="button" className="button button-danger small-button" onClick={() => removeProject(project)}>Delete</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeView === 'achievements' && (
          <section className="admin-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Verified milestones</p>
                <h2>Achievements</h2>
              </div>
              <button
                type="button"
                className="button button-primary small-button"
                onClick={() => {
                  setNotice(null)
                  setAchievementForm({ id: null, values: { ...emptyAchievement } })
                }}
              >
                + Add achievement
              </button>
            </div>
            {renderAchievementForm()}
            {achievementStatus === 'loading' && <p className="empty-state">Loading achievements…</p>}
            {achievementStatus === 'error' && (
              <div className="integration-state" role="status">
                <span className="integration-state-icon" aria-hidden="true">↗</span>
                <h3>Achievement API not available</h3>
                <p>{achievementError}</p>
                <p>No sample achievements are shown and no data has been changed.</p>
                <button type="button" className="text-button" onClick={loadDashboard}>Retry connection</button>
              </div>
            )}
            {achievementStatus === 'ready' && achievements.length === 0 && (
              <p className="empty-state">No achievements have been published yet.</p>
            )}
            {achievementStatus === 'ready' && achievements.length > 0 && (
              <div className="admin-achievement-list">
                {achievements.map((achievement) => (
                  <article className="admin-achievement-row" key={getId(achievement) || achievement.title}>
                    <div className="admin-achievement-mark" aria-hidden="true">✳</div>
                    <div className="admin-achievement-content">
                      <span className="achievement-badge">{achievement.type || 'Achievement'}</span>
                      {achievement.published === false && <span className="project-pill muted-pill">Draft</span>}
                      <h3>{achievement.title}</h3>
                      <p>{[achievement.issuer, achievement.date].filter(Boolean).join(' · ')}</p>
                      {achievement.description && <small>{achievement.description}</small>}
                    </div>
                    <div className="admin-project-actions">
                      <button type="button" className="button button-quiet small-button" onClick={() => startAchievementEdit(achievement)}>Edit</button>
                      <button type="button" className="button button-danger small-button" onClick={() => removeAchievement(achievement)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeView === 'profile' && (
          <section className="profile-settings-grid">
            <article className="admin-panel profile-settings-card profile-editor-card">
              <div className="panel-header">
                <div><p className="eyebrow">Public profile</p><h2>Portfolio content</h2></div>
              </div>
              {profileError && <p className="integration-note" role="status">The latest profile could not be loaded: {profileError}</p>}
              <form className="admin-form" onSubmit={saveProfile}>
                <div className="form-grid">
                  {[
                    ['displayName', 'Display name', 'text'],
                    ['role', 'Role', 'text'],
                    ['institution', 'Institution', 'text'],
                    ['location', 'Location', 'text'],
                    ['heroKicker', 'Hero headline', 'text'],
                    ['githubUrl', 'GitHub URL', 'url'],
                    ['linkedInUrl', 'LinkedIn URL', 'url'],
                    ['contactEmail', 'Public contact email', 'email']
                  ].map(([field, label, type]) => (
                    <label key={field}>
                      {label}
                      <input
                        type={type}
                        maxLength={field === 'heroKicker' ? 160 : 254}
                        value={profileValues[field]}
                        onChange={(event) => updateProfileField(field, event.target.value)}
                      />
                    </label>
                  ))}
                  <label className="form-span-2">
                    Hero introduction
                    <textarea
                      required
                      rows="3"
                      maxLength="1000"
                      value={profileValues.heroSummary}
                      onChange={(event) => updateProfileField('heroSummary', event.target.value)}
                    />
                  </label>
                  <label className="form-span-2">
                    About introduction
                    <textarea
                      required
                      rows="3"
                      maxLength="2000"
                      value={profileValues.aboutIntro}
                      onChange={(event) => updateProfileField('aboutIntro', event.target.value)}
                    />
                  </label>
                  <label className="form-span-2">
                    About highlights
                    <textarea
                      rows="5"
                      value={profileValues.aboutHighlights}
                      onChange={(event) => updateProfileField('aboutHighlights', event.target.value)}
                    />
                    <small>One item per line: Short label|Heading|Description</small>
                  </label>
                  <label className="form-span-2">
                    Areas of focus
                    <textarea
                      rows="3"
                      value={profileValues.focusAreas}
                      onChange={(event) => updateProfileField('focusAreas', event.target.value)}
                    />
                    <small>Enter one focus area per line.</small>
                  </label>
                  <label className="form-span-2">
                    Technical skills
                    <textarea
                      rows="5"
                      value={profileValues.skills}
                      onChange={(event) => updateProfileField('skills', event.target.value)}
                    />
                    <small>One group per line, formatted as: Group name|Skill one, Skill two</small>
                  </label>
                  <label className="form-span-2">
                    Education
                    <textarea
                      rows="4"
                      value={profileValues.education}
                      onChange={(event) => updateProfileField('education', event.target.value)}
                    />
                    <small>One item per line: Period|Qualification|Institution|Details</small>
                  </label>
                  <label className="form-span-2">
                    Experience
                    <textarea
                      rows="4"
                      value={profileValues.experience}
                      onChange={(event) => updateProfileField('experience', event.target.value)}
                    />
                    <small>One item per line: Period|Role|Organization|Description</small>
                  </label>
                </div>
                <div className="form-actions">
                  <button type="submit" className="button button-primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save public content'}
                  </button>
                  <button type="button" className="button button-quiet" onClick={() => setProfileForm(null)}>
                    Reset changes
                  </button>
                </div>
              </form>
            </article>

            <article className="admin-panel profile-settings-card">
              <div className="panel-header">
                <div><p className="eyebrow">Appearance</p><h2>Theme preference</h2></div>
              </div>
              <p className="profile-settings-copy">
                Use the theme control in the workspace header to switch Light or Dark. The preference is shared
                with the public portfolio; ambient day/night effects still follow local time.
              </p>
            </article>
          </section>
        )}

        {activeView === 'resume' && (
          <section className="admin-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Persistent document storage</p>
                <h2>Published resume</h2>
              </div>
            </div>
            {resumeError && <p className="integration-note" role="alert">{resumeError}</p>}
            {resume ? (
              <div className="resume-current">
                <p>
                  Current file · <strong>{resume.filename}</strong>
                  {typeof resume.size === 'number' && ` · ${(resume.size / (1024 * 1024)).toFixed(2)} MB`}
                  {resume.updatedAt && ` · Updated ${new Date(resume.updatedAt).toLocaleDateString()}`}
                </p>
                <div className="form-actions">
                  <a
                    className="button button-quiet small-button"
                    href={getResumeDownloadUrl(resume)}
                    download="Vithal_Kerkar_Resume.pdf"
                  >
                    Download current PDF
                  </a>
                  {resume.source !== 'bundled' && (
                    <button type="button" className="button button-danger small-button" disabled={saving} onClick={removeResume}>
                      Delete resume
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="empty-state">No resume has been published yet.</p>
            )}
            <form className="admin-form" ref={resumeFormRef} onSubmit={saveResume}>
              <label>
                {resume ? 'Replace resume PDF' : 'Upload resume PDF'}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  required
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null
                    setNotice(null)
                    if (
                      file &&
                      (!file.name.toLowerCase().endsWith('.pdf') ||
                        (file.type && file.type !== 'application/pdf'))
                    ) {
                      event.target.value = ''
                      setResumeFile(null)
                      setNotice({ type: 'error', text: 'Choose a PDF file.' })
                    } else if (file && file.size > maxResumeSize) {
                      event.target.value = ''
                      setResumeFile(null)
                      setNotice({ type: 'error', text: 'The PDF must be 5 MB or smaller.' })
                    } else {
                      setResumeFile(file)
                    }
                  }}
                />
                <small>PDF only, maximum 5 MB. Files are stored privately; the public download serves only the current version.</small>
              </label>
              {resumeFile && <p className="empty-state">Selected: {resumeFile.name}</p>}
              <div className="form-actions">
                <button type="submit" className="button button-primary" disabled={saving || !resumeFile}>
                  {saving ? 'Uploading…' : resume ? 'Replace published resume' : 'Publish resume'}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
