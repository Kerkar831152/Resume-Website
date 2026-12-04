const groups = [
  { index: '01', title: 'Programming languages', items: ['Python', 'JavaScript', 'C', 'C++'] },
  { index: '02', title: 'Frontend', items: ['React', 'HTML', 'CSS', 'Tailwind CSS'] },
  { index: '03', title: 'Backend', items: ['FastAPI', 'Node.js', 'Express', 'REST APIs'] },
  { index: '04', title: 'Databases', items: ['MySQL', 'MongoDB'] },
  { index: '05', title: 'DevOps & tools', items: ['Git', 'GitHub', 'VS Code'] },
  { index: '06', title: 'AI / ML & interests', items: ['AI/ML', 'Automation', 'Repository security'] },
  { index: '07', title: 'Mobile development', items: ['Exploring'] }
]
const skillIcons = {
  Python: 'https://cdn.simpleicons.org/python/3776AB',
  JavaScript: 'https://cdn.simpleicons.org/javascript/F7DF1E',
  C: 'https://cdn.simpleicons.org/c/A8B9CC',
  'C++': 'https://cdn.simpleicons.org/cplusplus/00599C',
  React: 'https://cdn.simpleicons.org/react/61DAFB',
  HTML: 'https://cdn.simpleicons.org/html5/E34F26',
  CSS: 'https://cdn.simpleicons.org/css/663399',
  'Tailwind CSS': 'https://cdn.simpleicons.org/tailwindcss/06B6D4',
  FastAPI: 'https://cdn.simpleicons.org/fastapi/009688',
  'Node.js': 'https://cdn.simpleicons.org/nodedotjs/5FA04E',
  Express: 'https://cdn.simpleicons.org/express/000000',
  MySQL: 'https://cdn.simpleicons.org/mysql/4479A1',
  MongoDB: 'https://cdn.simpleicons.org/mongodb/47A248',
  Git: 'https://cdn.simpleicons.org/git/F05032',
  GitHub: 'https://cdn.simpleicons.org/github/181717',
  'VS Code': 'https://cdn.simpleicons.org/visualstudiocode/007ACC'
}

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
                {items.map((item) => (
                  <span className="skill-token" key={item}>
                    <span className="skill-token-mark" aria-hidden="true">
                      <span className="skill-token-fallback">{item.slice(0, 2)}</span>
                      {skillIcons[item] && (
                        <img
                          src={skillIcons[item]}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          onError={(event) => event.currentTarget.remove()}
                        />
                      )}
                    </span>
                    {item}
                  </span>
                ))}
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
