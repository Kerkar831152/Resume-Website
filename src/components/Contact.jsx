import { useState } from 'react'
import { submitContactMessage } from '../services/contactService'
import { useProfile } from '../contexts/useProfile'

function Contact() {
  const { profile } = useProfile()
  const [status, setStatus] = useState('idle')
  const [notice, setNotice] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form).entries())
    setStatus('submitting')
    setNotice('')
    try {
      const response = await submitContactMessage(values)
      form.reset()
      setStatus('success')
      setNotice(response?.message || 'Your message has been sent.')
    } catch (error) {
      setStatus('error')
      setNotice(error instanceof Error ? error.message : 'Your message could not be sent. Please try again.')
    }
  }

  async function copyEmail() {
    const email = profile.contactEmail || import.meta.env.VITE_CONTACT_EMAIL
    if (!email) return
    try {
      await navigator.clipboard.writeText(email)
      setNotice('Email address copied.')
      setStatus('success')
    } catch {
      setNotice('Could not access the clipboard. Please copy the address manually.')
      setStatus('error')
    }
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
          {(profile.contactEmail || import.meta.env.VITE_CONTACT_EMAIL) && (
            <button className="copy-email" type="button" onClick={copyEmail}>
              {profile.contactEmail || import.meta.env.VITE_CONTACT_EMAIL} <span aria-hidden="true">⧉</span>
            </button>
          )}
          {(profile.linkedInUrl || import.meta.env.VITE_LINKEDIN_URL) && (
            <a className="contact-social" href={profile.linkedInUrl || import.meta.env.VITE_LINKEDIN_URL} target="_blank" rel="noreferrer">
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <label>
            Your name
            <input name="name" required maxLength="100" autoComplete="name" placeholder="How should I address you?" />
          </label>
          <label>
            Email address
            <input name="email" type="email" required maxLength="254" autoComplete="email" placeholder="you@example.com" />
          </label>
          <label>
            Subject
            <input name="subject" required maxLength="120" placeholder="What would you like to discuss?" />
          </label>
          <label>
            What’s on your mind?
            <textarea name="message" rows="4" required minLength="10" maxLength="5000" placeholder="A little context goes a long way…" />
          </label>

          {notice && <p className={status === 'error' ? 'form-error' : 'form-success'} role="status" aria-live="polite">{notice}</p>}

          <button className="button button-primary" type="submit" disabled={status === 'submitting'}>
            {status === 'submitting' ? 'Sending…' : 'Send message'} <span aria-hidden="true">↗</span>
          </button>
          <small className="form-hint">Your message will be sent directly to my email</small>
        </form>
      </div>
    </section>
  )
}

export default Contact
