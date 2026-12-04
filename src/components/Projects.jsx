import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getProjects } from '../services/projectService'

function getProjectCategory(project) {
  const category = (project.category || '').toLowerCase()
  if (category.includes('mobile')) return 'Mobile Applications'
  if (category.includes('hardware') || category.includes('iot')) return 'Hardware / IoT'
  return 'Web Development'
}

function Projects() {
  const [projects, setProjects] = useState([])
  const [status, setStatus] = useState('loading')
  const [filter, setFilter] = useState('All Projects')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProject, setSelectedProject] = useState(null)
  const [error, setError] = useState('')
  const modalCloseRef = useRef(null)
  const modalTriggerRef = useRef(null)
  const modalRef = useRef(null)

  useEffect(() => {
    if (!selectedProject) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modalCloseRef.current?.focus()

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedProject(null)
    }
    document.addEventListener('keydown', closeOnEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
      modalTriggerRef.current?.focus()
    }
  }, [selectedProject])

  const loadProjects = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      setProjects(await getProjects())
      setStatus('ready')
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : ''
      setError(
        message === 'Failed to fetch'
          ? 'The projects service could not be reached. Check the API connection and try again.'
          : message || 'Projects could not be loaded right now.'
      )
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) loadProjects()
    })
    return () => {
      cancelled = true
    }
  }, [loadProjects])

  const filters = ['All Projects', 'Web Development', 'Mobile Applications', 'Hardware / IoT']

  const visibleProjects = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return projects.filter((project) => {
      const category = getProjectCategory(project)
      const matchesFilter = filter === 'All Projects' || category === filter
      if (!matchesFilter) return false
      if (!query) return true

      const haystack = [
        project.title,
        project.description,
        project.category,
        ...(Array.isArray(project.technologies) ? project.technologies : [])
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(query)
    })
  }, [filter, projects, searchTerm])

  const cards = [...visibleProjects].sort((first, second) => Number(Boolean(second.featured)) - Number(Boolean(first.featured)))

  return (
    <section id="projects" className="section">
      <div className="section-inner">
        <div className="section-heading-row">
          <div>
            <div className="eyebrow">Selected work</div>
            <h2 className="section-title">
              Projects &amp; practical
              <br />
              <em>work.</em>
            </h2>
          </div>
          <p className="section-side-note">
            Project details are loaded from the portfolio API and shown as they are published.
          </p>
        </div>

        <div className="project-toolbar">
          <div className="filter-row" role="group" aria-label="Filter projects">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? 'filter-chip active' : 'filter-chip'}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="search-field" aria-label="Search projects">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search projects…"
            />
          </label>
        </div>

        {status === 'loading' && (
          <div className="project-state">Loading projects<span className="loading-pulse">···</span></div>
        )}

        {status === 'error' && (
          <div className="project-state">
            {error}
            <button type="button" className="text-button" onClick={loadProjects}>
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && cards.length === 0 && (
          <div className="project-state">No projects in this category yet. Check back soon.</div>
        )}

        {status === 'ready' && cards.length > 0 && (
          <div className="project-grid">
            {cards.map((project, index) => (
              <article
                className={`project-card ${project.featured ? 'featured-project' : ''}`}
                key={project._id || project.id || project.title}
                onClick={(event) => {
                  modalTriggerRef.current = event.currentTarget
                  setSelectedProject(project)
                }}
                tabIndex={-1}
                style={{ '--card-index': index }}
              >
                <div className="project-visual">
                  {project.image ? (
                    <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
                  ) : (
                    <div className="project-placeholder">
                      <span>0{index + 1}</span>
                      <div className="placeholder-lines" />
                      <small>PROJECT / {project.category || 'PREVIEW'}</small>
                    </div>
                  )}
                  <span className="project-number">{project.featured ? 'FEATURED' : `0${index + 1}`}</span>
                </div>

                <div className="project-body">
                  <div className="project-meta">
                    {getProjectCategory(project)}
                    <span>↗</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>

                  <div className="tech-list">
                    {(Array.isArray(project.technologies) ? project.technologies : []).map((technology) => (
                      <span key={`${project.title}-${technology}`}>{technology}</span>
                    ))}
                  </div>

                  <div className="project-links">
                    <button className="project-detail-trigger" type="button" onClick={(event) => {
                      event.stopPropagation()
                      modalTriggerRef.current = event.currentTarget
                      setSelectedProject(project)
                    }}>
                      View details <span aria-hidden="true">↗</span>
                    </button>
                    {(project.githubUrl || project.github) && (
                      <a href={project.githubUrl || project.github} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>
                        GitHub ↗
                      </a>
                    )}
                    {(project.liveUrl || project.liveDemo) && (
                      <a href={project.liveUrl || project.liveDemo} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>
                        Live preview ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedProject && (
        <div className="project-modal-backdrop" onClick={() => setSelectedProject(null)}>
          <div
            className="project-modal"
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key !== 'Tab') return

              const focusableElements = modalRef.current?.querySelectorAll(
                'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])'
              )
              if (!focusableElements?.length) return

              const firstElement = focusableElements[0]
              const lastElement = focusableElements[focusableElements.length - 1]

              if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault()
                lastElement.focus()
              } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault()
                firstElement.focus()
              }
            }}
          >
            <button className="modal-close" ref={modalCloseRef} type="button" onClick={() => setSelectedProject(null)} aria-label="Close project details">
              ×
            </button>

            <div className="modal-media">
              {selectedProject.image ? (
                <img src={selectedProject.image} alt={`${selectedProject.title} preview`} />
              ) : (
                <div className="project-placeholder compact">
                  <span>◆</span>
                  <div className="placeholder-lines" />
                </div>
              )}
            </div>

            <div className="modal-body">
              <span className="project-meta">
                {getProjectCategory(selectedProject)}
                {selectedProject.featured && <span className="featured-pill">Featured</span>}
              </span>
              <h3 id="project-modal-title">{selectedProject.title}</h3>
              <p>{selectedProject.description}</p>

              <div className="tech-list">
                {(Array.isArray(selectedProject.technologies) ? selectedProject.technologies : []).map((technology) => (
                  <span key={`${selectedProject.title}-detail-${technology}`}>{technology}</span>
                ))}
              </div>

              <div className="project-links modal-links">
                {(selectedProject.githubUrl || selectedProject.github) && (
                  <a href={selectedProject.githubUrl || selectedProject.github} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                )}
                {(selectedProject.liveUrl || selectedProject.liveDemo) && (
                  <a href={selectedProject.liveUrl || selectedProject.liveDemo} target="_blank" rel="noreferrer">
                    Live preview ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default Projects
