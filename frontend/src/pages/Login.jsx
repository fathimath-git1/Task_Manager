import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ username, password })
      navigate('/dashboard')
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Login failed'
      setError(String(msg))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 520, margin: '32px auto' }}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>Login</div>
            <div className="small">Use your username & password</div>
          </div>
          <Link className="badge" to="/register">
            Create account
          </Link>
        </div>

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: 10 }}>
            <div className="small" style={{ marginBottom: 6 }}>
              Username
            </div>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>

          <div style={{ marginBottom: 10 }}>
            <div className="small" style={{ marginBottom: 6 }}>
              Password
            </div>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error ? <div className="error" style={{ marginBottom: 10 }}>{error}</div> : null}

          <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  )
}
