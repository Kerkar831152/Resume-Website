const links = ['About', 'Skills', 'Projects', 'Education', 'Achievements', 'Contact']
const linkedInUrl = import.meta.env.VITE_LINKEDIN_URL

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <a className="footer-brand" href="#home">
          VK<span> · Vithal Kerkar</span>
        </a>

        <nav aria-label="Footer navigation">
          {links.map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`}>
              {item}
            </a>
          ))}
        </nav>

        <a className="footer-social" href="https://github.com/Kerkar831152" target="_blank" rel="noreferrer">
          GitHub <span aria-hidden="true">↗</span>
        </a>
        {linkedInUrl && (
          <a className="footer-social" href={linkedInUrl} target="_blank" rel="noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        )}

        <small>© {new Date().getFullYear()} Vithal Kerkar. Built with curiosity.</small>
      </div>
    </footer>
  )
}

export default Footer
