import { getResumeDownloadUrl } from '../services/resumeService'
import { useProfile } from '../contexts/useProfile'

function Hero() {
  const { profile, resume } = useProfile()
  const [firstName, ...remainingName] = (profile.displayName || 'Vithal Kerkar').trim().split(/\s+/)
  const lastName = remainingName.join(' ')
  const links = [
    { label: 'GitHub', href: profile.githubUrl },
    ...((profile.linkedInUrl || import.meta.env.VITE_LINKEDIN_URL)
      ? [{ label: 'LinkedIn', href: profile.linkedInUrl || import.meta.env.VITE_LINKEDIN_URL }]
      : []),
    ...((profile.contactEmail || import.meta.env.VITE_CONTACT_EMAIL)
      ? [{ label: 'Email', href: `mailto:${profile.contactEmail || import.meta.env.VITE_CONTACT_EMAIL}` }]
      : [])
  ].filter((social) => social.href)

  return (
    <section id="home" className="hero">
      <div className="hero-grid" />
      <div className="hero-glow hero-glow-one" />
      <div className="hero-glow hero-glow-two" />

      <div className="hero-inner">
        <div className="hero-copy">
          <div className="availability">
            <span className="status-dot" />
            {profile.role} · {profile.institution}
          </div>

          <p className="hero-kicker">{profile.heroKicker}</p>
          <h1>
            {firstName} {lastName && <span>{lastName}.</span>}
          </h1>

          <p className="hero-summary">{profile.heroSummary}</p>

          <div className="hero-actions">
            <a className="button button-primary" href="#projects">
              View Projects <span>↗</span>
            </a>
            <a className="button button-quiet" href="#contact">
              Contact Me <span>↗</span>
            </a>
            {resume && (
              <a
                className="button button-ghost"
                href={getResumeDownloadUrl(resume)}
                download="Vithal_Kerkar_Resume.pdf"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
                  <path d="M12 3v11m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />
                </svg>
                Download Resume
              </a>
            )}
          </div>

          <div className="hero-social" aria-label="Social links">
            <span>Find me</span>
            {links.map((social) => (
              <a key={social.label} href={social.href} target={social.href.startsWith('http') ? '_blank' : undefined} rel={social.href.startsWith('http') ? 'noreferrer' : undefined}>
                {social.label}
              </a>
            ))}
            <span className="hero-location">{profile.location}</span>
          </div>
        </div>

        <div className="hero-art" aria-label="Developer workspace visual">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="portrait-frame portrait-frame-empty">
            <img
              src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=960&q=80"
              srcSet="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=640&q=75 640w, https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=960&q=80 960w"
              sizes="(max-width: 640px) 75vw, 390px"
              alt="Laptop and workspace set up for software development"
              fetchPriority="high"
            />
          </div>
          <div className="art-caption">
            <span className="caption-dot" />
            Curious by nature
            <br />
            Building with purpose
          </div>
        </div>
      </div>

      <a className="scroll-cue" href="#about">
        <span /> Scroll to explore
      </a>
    </section>
  )
}

export default Hero
