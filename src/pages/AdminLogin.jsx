import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle'
import { loginAdmin } from '../services/authService'

function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await loginAdmin(email, password)
      if (!data?.token) throw new Error('The API did not return an authentication token.')
      localStorage.setItem('token', data.token)
      navigate('/admin/dashboard')
    } catch (loginError) {
      setError(loginError.message || 'Unable to sign in. Check the API connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-grid" aria-hidden="true" />
      <section className="admin-login-card">
        <div className="admin-login-top">
          <Link className="admin-back" to="/">← Back to portfolio</Link>
          <ThemeToggle />
        </div>
        <div className="admin-login-mark">VK</div>
        <p className="admin-eyebrow">Private workspace</p>
        <h1>Welcome back.</h1>
        <p className="admin-login-copy">Sign in to manage your portfolio projects.</p>
        <form onSubmit={handleLogin} className="admin-login-form">
          <label>
            Email address
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <button className="admin-submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'} <span>↗</span>
          </button>
        </form>
        <p className="admin-login-foot">Authentication is verified by the portfolio API.</p>
      </section>
    </main>
  )
}
export default AdminLogin
