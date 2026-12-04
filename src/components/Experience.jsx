import { useProfile } from '../contexts/useProfile'

function Experience() {
  const { profile } = useProfile()
  if (!profile.experience?.length) return null

  return (
    <section id="experience" className="section">
      <div className="section-inner education-layout">
        <div>
          <div className="eyebrow">Applied learning</div>
          <h2 className="section-title">Experience &amp; <em>practice.</em></h2>
        </div>
        <div className="timeline">
          {profile.experience.map((item, index) => (
            <article className="timeline-item" key={`${item.title}-${index}`}>
              <span className="timeline-dot" />
              <small>{item.period}</small>
              <h3>{item.title}</h3>
              <p>{item.organization}</p>
              <span className="timeline-year">{item.description}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Experience
