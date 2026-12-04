const focusAreas = ['Full-stack development', 'FastAPI', 'AI/ML integration', 'Automation', 'Repository security']

function About() {
  return (
    <section id="about" className="section section-alt">
      <div className="section-inner">
        <div className="about-heading">
          <div className="eyebrow">A little about me</div>
          <h2 className="section-title">
            I like figuring out
            <br />
            <em>how things work.</em>
          </h2>
        </div>

        <div className="about-content">
          <p className="about-intro">
            I’m a second-year Computer Science and Engineering student at Goa Engineering College. I learn by
            building useful software and understanding the systems behind it.
          </p>

          <div className="about-panels">
            <article className="about-panel">
              <span className="about-panel-index">01 / BUILD</span>
              <h3>From interface to API</h3>
              <p>
                I enjoy full-stack work, especially connecting a clear user experience with reliable backend
                logic. My project work includes RepLock, AshenAudit, and AcadFlow.
              </p>
            </article>
            <article className="about-panel">
              <span className="about-panel-index">02 / EXPLORE</span>
              <h3>Practical, security-aware tools</h3>
              <p>
                I’m interested in AI/ML integration, automation, developer tooling, and making software
                workflows more dependable.
              </p>
            </article>
            <article className="about-panel">
              <span className="about-panel-index">03 / GROW</span>
              <h3>Systems beyond the code</h3>
              <p>
                I’m exploring DevOps and MLOps to learn how applications and machine-learning systems are
                deployed, monitored, and maintained.
              </p>
            </article>
          </div>

          <figure className="about-visual">
            <img
              src="/images/Ashenaudit.png"
              alt="AshenAudit project logo, shown as a shield with a check mark"
              loading="lazy"
              width="256"
              height="256"
            />
            <figcaption>
              <span>Learning through shipping</span>
              RepLock · AshenAudit · AcadFlow
            </figcaption>
          </figure>

          <div className="about-tags" aria-label="Areas of interest">
            {focusAreas.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
