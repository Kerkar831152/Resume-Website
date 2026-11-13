const socials = [
  { label: 'GitHub', href: 'https://github.com/Kerkar831152' },
  { label: 'Contact', href: '#contact' }
]

function Hero() {
  const resumeAvailable = false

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

          <p className="hero-kicker">Hello, I’m</p>
          <h1>
            Vithal <span>Kerkar.</span>
          </h1>

          <p className="hero-summary">
            I’m interested in full-stack development, useful backend systems, and practical software solutions.
          </p>

          <div className="hero-actions">
            <a className="button button-primary" href="#projects">
              View Projects <span>↗</span>
            </a>
            <a className="button button-quiet" href="#contact">
              Contact Me <span>↗</span>
            </a>
            {resumeAvailable && (
              <a className="button button-ghost" href="/resume.pdf" target="_blank" rel="noreferrer">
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

        <div className="hero-art" aria-label="Reserved profile photo area">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          {/* Replace this frame with the owner's photo asset when it is ready. */}
          <div className="portrait-frame portrait-frame-empty" role="img" aria-label="Reserved for Vithal's profile photo" />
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
