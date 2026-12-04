import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router-dom"
import './index.css'
import App from './App.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import ProtectedRoute from './pages/ProtectedRoute.jsx'
import { AppearanceProvider } from './appearance/AppearanceContext.jsx'
import { ProfileProvider } from './contexts/ProfileContext.jsx'
createRoot(document.getElementById('root')).render(
    <StrictMode>
        <AppearanceProvider>
            <ProfileProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<App />} />
                        <Route path="/admin/login" element={<AdminLogin />} />
                        <Route path="/admin/dashboard" element={
                          <ProtectedRoute>
                            <AdminDashboard />
                          </ProtectedRoute>
                        } />
                    </Routes>
                </BrowserRouter>
            </ProfileProvider>
        </AppearanceProvider>
    </StrictMode>
)