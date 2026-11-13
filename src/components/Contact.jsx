import { useState } from 'react'

function Contact() {
  const [prepared, setPrepared] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const subject = encodeURIComponent(form.get('subject'))
    const body = encodeURIComponent(
      `${form.get('message')}\n\nFrom: ${form.get('name')}\nReply to: ${form.get('email')}`
    )
    const recipient = import.meta.env.VITE_CONTACT_EMAIL || ''
    setPrepared(true)
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact" className="section contact-section">
      <div className="section-inner contact-layout">
        <div>
          <div className="eyebrow">Let’s connect</div>
          <h2 className="section-title">
            Have an idea?
            <br />
            <em>Let’s talk.</em>
          </h2>
          <p className="section-lede">
            I’m always glad to hear about interesting projects, collaborations, and opportunities to learn.
          </p>

          <div className="contact-note">
            <span>↗</span>
            <div>
              <strong>Based in Goa, India</strong>
              <small>Open to thoughtful conversations</small>
            </div>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <label>
            Your name
            <input name="name" required placeholder="How should I address you?" />
          </label>
          <label>
            Email address
            <input name="email" type="email" required placeholder="you@example.com" />
          </label>
          <label>
            Subject
            <input name="subject" required maxLength="120" placeholder="What would you like to discuss?" />
          </label>
          <label>
            What’s on your mind?
            <textarea name="message" rows="4" required minLength="10" placeholder="A little context goes a long way…" />
          </label>

          {prepared && (
            <p className="form-success" role="status" aria-live="polite">
              Your email app should open with a draft. Add a recipient if needed; this site does not send or store messages.
            </p>
          )}

          <button className="button button-primary" type="submit">
            Prepare message <span>↗</span>
          </button>
          <small className="form-hint">
            Prepares a draft only. Set <code>VITE_CONTACT_EMAIL</code> to configure the recipient; no message is sent or stored here.
          </small>
        </form>
      </div>
    </section>
  )
}

export default Contact
