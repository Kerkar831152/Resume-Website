import { useEffect, useRef, useState } from 'react'
import ThemeToggle from './ThemeToggle'
import { useProfile } from '../contexts/useProfile'
import { getResumeDownloadUrl } from '../services/resumeService'

const links = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' }
]
function Navbar({ activeSection }) {
  const { profile, resume } = useProfile()
  const [open, setOpen] = useState(false)
  const navRef = useRef(null)
  const menuButtonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const handlePointerDown = (event) => {
      const target = event.target
      if (!navRef.current?.contains(target) && !menuButtonRef.current?.contains(target)) setOpen(false)
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <header className="navbar">
      <div className="nav-inner">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <span className="brand-mark">VK</span>
          <span className="brand-copy">
            {profile.displayName}
            <small>Developer portfolio</small>
          </span>
        </a>

        <div className="nav-actions">
          <ThemeToggle />
          <button
            className="menu-toggle"
            ref={menuButtonRef}
            onClick={() => setOpen((currentState) => !currentState)}
            aria-expanded={open}
            aria-controls="primary-navigation"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="menu-icon" aria-hidden="true">{open ? '×' : '☰'}</span>
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>
        </div>

        <nav
          id="primary-navigation"
          ref={navRef}
          className={open ? 'nav-links nav-open' : 'nav-links'}
          aria-label="Main navigation"
        >
          {[
            ...links.slice(0, 5),
            ...(profile.experience?.length ? [{ id: 'experience', label: 'Experience' }] : []),
            ...links.slice(5)
          ].map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeSection === id ? 'nav-link active' : 'nav-link'}
              aria-current={activeSection === id ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
          {resume && (
            <a className="nav-link mobile-resume-link" href={getResumeDownloadUrl(resume)} download="Vithal_Kerkar_Resume.pdf">
              Download resume
            </a>
          )}
        </nav>
        {resume && (
          <a className="nav-resume" href={getResumeDownloadUrl(resume)} download="Vithal_Kerkar_Resume.pdf">
            Resume <span aria-hidden="true">↓</span>
          </a>
        )}
      </div>
    </header>
  )
}

export default Navbar
