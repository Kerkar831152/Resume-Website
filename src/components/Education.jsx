const educationTimeline = [
  {
    period: 'Second year',
    title: 'Computer Science Engineering',
    place: 'Goa Engineering College',
    detail: 'Undergraduate studies'
  }
]

function Education() {
  return (
    <section id="education" className="section section-alt">
      <div className="section-inner education-layout">
        <div>
          <div className="eyebrow">The journey so far</div>
          <h2 className="section-title">
            Education &amp;
            <br />
            <em>growth.</em>
          </h2>
          <p className="section-lede">A foundation for the problems I want to solve next.</p>
        </div>

        <div className="timeline">
          {educationTimeline.map((item) => (
            <article className="timeline-item" key={item.title}>
              <span className="timeline-dot" />
              <small>{item.period} · undergraduate</small>
              <h3>{item.title}</h3>
              <p>{item.place}</p>
              <span className="timeline-year">{item.detail}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Education
