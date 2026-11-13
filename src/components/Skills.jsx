const groups = [
  { index: '01', title: 'Languages', items: ['Python', 'JavaScript', 'C', 'C++'] },
  { index: '02', title: 'Frontend', items: ['React', 'HTML', 'CSS', 'Tailwind CSS'] },
  { index: '03', title: 'Backend', items: ['FastAPI', 'Node.js', 'Express', 'REST APIs'] },
  { index: '04', title: 'Data', items: ['MySQL', 'MongoDB'] },
  { index: '05', title: 'Developer tools', items: ['Git', 'GitHub', 'VS Code'] },
  { index: '06', title: 'Areas I’m exploring', items: ['AI/ML', 'Automation', 'Repository security'] }
]

function Skills() {
  return (
    <section id="skills" className="section">
      <div className="section-inner">
        <div className="eyebrow">Tools of the trade</div>
        <h2 className="section-title">
          Learning by <em>building.</em>
        </h2>
        <p className="section-lede">
          Technologies and areas I’m working with or exploring through coursework and hands-on projects.
        </p>

        <div className="skills-grid">
          {groups.map(({ index, title, items }) => (
            <article className="skill-card" key={index}>
              <span className="skill-index">{index}</span>
              <h3>{title}</h3>
              <div className="skill-items">
                {items.map((item) => <span key={item}>{item}</span>)}
              </div>
              <div className="skill-line" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skills
