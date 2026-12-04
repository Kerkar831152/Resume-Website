const socials = [
  { label: 'GitHub', href: 'https://github.com/Kerkar831152' },
  ...(import.meta.env.VITE_LINKEDIN_URL
    ? [{ label: 'LinkedIn', href: import.meta.env.VITE_LINKEDIN_URL }]
    : []),
  ...(import.meta.env.VITE_CONTACT_EMAIL
    ? [{ label: 'Email', href: `mailto:${import.meta.env.VITE_CONTACT_EMAIL}` }]
    : [])
]
const resumeUrl = import.meta.env.VITE_RESUME_URL

function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-grid" />
      <div className="hero-glow hero-glow-one" />
      <div className="hero-glow hero-glow-two" />

      <div className="hero-inner">
        <div className="hero-copy">
          <div className="availability">
            <span className="status-dot" />
            Second-year CSE student · Goa Engineering College
          </div>

          <p className="hero-kicker">Full-stack developer · software builder</p>
          <h1>
            Vithal <span>Kerkar.</span>
          </h1>

          <p className="hero-summary">
            Computer Science Engineering student building thoughtful interfaces and reliable software for
            practical problems.
          </p>

          <div className="hero-actions">
            <a className="button button-primary" href="#projects">
              View Projects <span>↗</span>
            </a>
            <a className="button button-quiet" href="#contact">
              Contact Me <span>↗</span>
            </a>
            {resumeUrl && (
              <a className="button button-ghost" href={resumeUrl} target="_blank" rel="noreferrer">
                Download Resume <span>↓</span>
              </a>
            )}
          </div>

          <div className="hero-social" aria-label="Social links">
            <span>Find me</span>
            {socials.map((social) => (
              <a key={social.label} href={social.href} target={social.href.startsWith('http') ? '_blank' : undefined} rel={social.href.startsWith('http') ? 'noreferrer' : undefined}>
                {social.label}
              </a>
            ))}
            <span className="hero-location">Goa, India</span>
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
