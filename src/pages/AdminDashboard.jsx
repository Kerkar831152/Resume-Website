import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle'
import {
  createAchievement,
  deleteAchievement,
  getAchievements,
  updateAchievement
} from '../services/achievementService'
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject
} from '../services/projectService'

const navigation = [
  { id: 'overview', label: 'Overview', icon: '◫' },
  { id: 'projects', label: 'Projects', icon: '◇' },
  { id: 'achievements', label: 'Achievements', icon: '✳' },
  { id: 'profile', label: 'Profile & settings', icon: '◎' }
]

const emptyProject = {
  title: '',
  description: '',
  technologies: '',
  category: 'Web Development',
  featured: false,
  githubUrl: '',
  liveUrl: '',
  image: ''
}

const emptyAchievement = {
  title: '',
  type: '',
  issuer: '',
  date: '',
  description: '',
  proofUrl: '',
  image: ''
}

function getId(item) {
  return item._id || item.id
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : 'request failed'
}

function AdminDashboard() {
  const navigate = useNavigate()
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
  const [saving, setSaving] = useState(false)

  const loadDashboard = useCallback(async () => {
    const [projectResult, achievementResult] = await Promise.allSettled([
      getProjects(),
      getAchievements()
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
    localStorage.removeItem('token')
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
        image: project.image || ''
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
        image: achievement.image || ''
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

  const featuredCount = projectStatus === 'ready' && projects.length > 0 && projects.every((project) => 'featured' in project)
    ? projects.filter((project) => project.featured).length
    : null

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/">
          <span className="brand-mark">VK</span>
          <span>
            <strong>Vithal Kerkar</strong>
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
                <span>Featured projects</span>
                <strong>{featuredCount ?? '—'}</strong>
                <small>{featuredCount === null ? 'Not provided by current API' : 'Marked for emphasis'}</small>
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
              <p className="empty-state">The current API does not expose activity history, so no activity is shown.</p>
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
              Project categories and featured status are saved with each project. Project image uploads still
              need a storage endpoint; this form accepts image URLs.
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
            <article className="admin-panel profile-settings-card">
              <div className="panel-header">
                <div><p className="eyebrow">Public profile</p><h2>Profile details</h2></div>
              </div>
              <dl className="profile-detail-list">
                <div><dt>Name</dt><dd>Vithal Kerkar</dd></div>
                <div><dt>Role</dt><dd>Second-year CSE student</dd></div>
                <div><dt>Institution</dt><dd>Goa Engineering College</dd></div>
                <div><dt>Location</dt><dd>Goa, India</dd></div>
                <div><dt>GitHub</dt><dd><a href="https://github.com/Kerkar831152" target="_blank" rel="noreferrer">Kerkar831152 ↗</a></dd></div>
              </dl>
              <p className="integration-note">
                Profile editing is read-only until a profile API is available. These details are not saved from this page.
              </p>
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

            <article className="admin-panel profile-settings-card">
              <div className="panel-header">
                <div><p className="eyebrow">Contact &amp; résumé</p><h2>Public details</h2></div>
              </div>
              <p className="profile-settings-copy">
                No public email or résumé file is configured. Add a contact address or résumé asset to the profile API before publishing it here.
              </p>
              <span className="integration-status">Not configured</span>
            </article>
          </section>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
