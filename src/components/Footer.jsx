import { useProfile } from '../contexts/useProfile'
import { Link } from 'react-router-dom'

const links = ['About', 'Skills', 'Projects', 'Education', 'Achievements', 'Contact']

function Footer() {
  const { profile } = useProfile()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <a className="footer-brand" href="#home">
        VK<span> · {profile.displayName}</span>
        </a>

        <nav aria-label="Footer navigation">
          {[...links.slice(0, 4), ...(profile.experience?.length ? ['Experience'] : []), ...links.slice(4)].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`}>
              {item}
            </a>
          ))}
        </nav>

        {profile.githubUrl && (
          <a className="footer-social" href={profile.githubUrl} target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        )}
        {(profile.linkedInUrl || import.meta.env.VITE_LINKEDIN_URL) && (
          <a className="footer-social" href={profile.linkedInUrl || import.meta.env.VITE_LINKEDIN_URL} target="_blank" rel="noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        )}
        <Link className="admin-entry" to="/admin/login">Admin login</Link>

        <small>© {new Date().getFullYear()} Vithal Kerkar. Built with curiosity.</small>
      </div>
    </footer>
  )
}

export default Footer
