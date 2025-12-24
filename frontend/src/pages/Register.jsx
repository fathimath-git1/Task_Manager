import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../contexts/AuthContext'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register({ username, email, password })
      navigate('/dashboard')
    } catch (err) {
      const data = err?.response?.data
      const msg =
        (typeof data === 'string' && data) ||
        data?.detail ||
        (data && JSON.stringify(data)) ||
        'Registration failed'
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
            <div style={{ fontSize: 22, fontWeight: 700 }}>Register</div>
            <div className="small">Create your account</div>
          </div>
          <Link className="badge" to="/login">
            Login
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
              Email
            </div>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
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
            {submitting ? 'Creating...' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  )
}
