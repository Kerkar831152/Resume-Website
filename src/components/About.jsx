import { useProfile } from '../contexts/useProfile'

const defaultHighlights = [
  {
    label: '01 / BUILD',
    heading: 'From interface to API',
    description: 'I enjoy full-stack work, especially connecting a clear user experience with reliable backend logic. My project work includes RepLock, AshenAudit, and AcadFlow.'
  },
  {
    label: '02 / EXPLORE',
    heading: 'Practical, security-aware tools',
    description: 'I’m interested in AI/ML integration, automation, developer tooling, and making software workflows more dependable.'
  },
  {
    label: '03 / GROW',
    heading: 'Systems beyond the code',
    description: 'I’m exploring DevOps and MLOps to learn how applications and machine-learning systems are deployed, monitored, and maintained.'
  }
]
const focusAreas = ['Full-stack development', 'FastAPI', 'AI/ML integration', 'Automation', 'Repository security']

function About() {
  const { profile } = useProfile()
  const highlights = profile.aboutHighlights ?? defaultHighlights
  const focusTags = profile.focusAreas ?? focusAreas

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
            {profile.aboutIntro}
          </p>

          <div className="about-panels">
            {highlights.map((item) => (
              <article className="about-panel" key={item.label}>
                <span className="about-panel-index">{item.label}</span>
                <h3>{item.heading}</h3>
                <p>{item.description}</p>
              </article>
            ))}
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
            {focusTags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
