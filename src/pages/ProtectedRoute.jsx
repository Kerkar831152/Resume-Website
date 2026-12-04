import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getAdminSession, logoutAdmin } from '../services/authService'

const ProtectedRoute = ({ children }) => {
    const [sessionState, setSessionState] = useState(
        () => localStorage.getItem('token') ? 'checking' : 'expired'
    )

    useEffect(() => {
        let active = true
        const expireSession = () => {
            if (active) setSessionState('expired')
        }
        window.addEventListener('auth:expired', expireSession)

        if (localStorage.getItem('token')) {
            getAdminSession()
                .then(() => {
                    if (active) setSessionState('valid')
                })
                .catch(() => {
                    logoutAdmin()
                    if (active) setSessionState('expired')
                })
        }

        return () => {
            active = false
            window.removeEventListener('auth:expired', expireSession)
        }
    }, [])

    if (sessionState === 'checking') {
        return <main className="admin-login-page"><p role="status">Verifying administrator session…</p></main>
    }
    if (sessionState !== 'valid') return <Navigate to="/admin/login" replace />
    return children
}

export default ProtectedRoute;
