import {
  siCplusplus,
  siExpress,
  siFastapi,
  siGit,
  siGithub,
  siJavascript,
  siLinux,
  siMongodb,
  siNodedotjs,
  siOllama,
  siPostgresql,
  siPydantic,
  siPython,
  siReact,
  siSqlalchemy,
  siTailwindcss,
  siTypescript,
  siUbuntu,
  siVite
} from 'simple-icons'
import { useProfile } from '../contexts/useProfile'

const groups = [
  { title: 'Programming', items: ['Python', 'JavaScript', 'TypeScript', 'C++'] },
  { title: 'Backend', items: ['FastAPI', 'Node.js', 'Express', 'REST APIs', 'Pydantic', 'SQLAlchemy', 'Alembic'] },
  { title: 'Frontend', items: ['React', 'Vite', 'Tailwind CSS'] },
  { title: 'Databases', items: ['PostgreSQL', 'MongoDB'] },
  {
    title: 'Linux & development tools',
    items: ['Linux fundamentals', 'Ubuntu (WSL)', 'Linux terminal & file operations', 'Git', 'GitHub', 'PowerShell']
  },
  { title: 'AI & local development', items: ['Ollama', 'Qwen local models', 'Basic conversational AI integration'] }
]
const skillIcons = {
  Python: siPython,
  JavaScript: siJavascript,
  TypeScript: siTypescript,
  'C++': siCplusplus,
  React: siReact,
  Vite: siVite,
  'Tailwind CSS': siTailwindcss,
  FastAPI: siFastapi,
  'Node.js': siNodedotjs,
  Express: siExpress,
  Pydantic: siPydantic,
  SQLAlchemy: siSqlalchemy,
  PostgreSQL: siPostgresql,
  MongoDB: siMongodb,
  Git: siGit,
  GitHub: siGithub,
  'Linux fundamentals': siLinux,
  'Ubuntu (WSL)': siUbuntu,
  Ollama: siOllama
}

function Skills() {
  const { profile } = useProfile()
  const skillGroups = profile.skills ?? groups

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
          {skillGroups.map(({ title, items }, index) => (
            <article className="skill-card" key={`${title}-${index}`}>
              <span className="skill-index">{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <div className="skill-items">
                {items.map((item) => (
                  <span className="skill-token" key={item}>
                    {skillIcons[item] && (
                      <span className="skill-token-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" focusable="false">
                          <path d={skillIcons[item].path} />
                        </svg>
                      </span>
                    )}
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
