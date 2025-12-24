import React from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'

import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import TaskForm from './pages/TaskForm'

function NavBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <div className="nav">
      <div className="nav-inner">
        <div className="row" style={{ gap: 10 }}>
          <Link className="nav-title" to={isAuthenticated ? '/dashboard' : '/login'}>
            Task Manager
          </Link>
          <span className={`badge badge-${theme === 'dark' ? 'neutral' : 'soft'}`}>{theme === 'dark' ? 'Dark' : 'Light'}</span>
        </div>

        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost theme-btn" onClick={toggleTheme}>
            <span className={`theme-dot ${theme === 'dark' ? 'is-dark' : 'is-light'}`} />
            Theme
          </button>

          {isAuthenticated ? (
            <>
              <span className="badge">{user?.username}</span>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  logout()
                  if (location.pathname !== '/login') navigate('/login')
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn" to="/login">
                Login
              </Link>
              <Link className="btn btn-primary" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function IndexRedirect() {
  const { loading, isAuthenticated } = useAuth()
  if (loading) return null
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
}

function PublicOnly({ children }) {
  const { loading, isAuthenticated } = useAuth()
  if (loading) return null
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<IndexRedirect />} />

      <Route
        path="/login"
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <Register />
          </PublicOnly>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/task/new"
        element={
          <ProtectedRoute>
            <TaskForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/task/edit/:id"
        element={
          <ProtectedRoute>
            <TaskForm />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NavBar />
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  )
}
