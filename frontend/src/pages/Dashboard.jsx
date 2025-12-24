import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { api } from '../api/client'
import { useAuth } from '../contexts/AuthContext'
import ProgressBar from '../components/ProgressBar'

function priorityLabel(p) {
  if (p === 'high') return 'High'
  if (p === 'low') return 'Low'
  return 'Medium'
}

function priorityVariant(p) {
  if (p === 'high') return 'danger'
  if (p === 'low') return 'soft'
  return 'warning'
}

function statusInfo(t) {
  const percent = Number(t.completed_percent || 0)
  const completed = !!t.completed || percent >= 100
  if (completed) return { label: 'Completed', variant: 'success' }
  if (percent > 0) return { label: 'In Progress', variant: 'info' }
  return { label: 'Pending', variant: 'neutral' }
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [data, setData] = useState({ count: 0, results: [] })

  const query = useMemo(() => {
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (status !== 'all') params.set('status', status)
    params.set('page', String(page))
    return params.toString()
  }, [status, search, page])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/api/tasks/?${query}`)
      setData({ count: res.data.count, results: res.data.results || [] })
    } catch {
      setError('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => {
    load()
  }, [load])

  const totalPages = Math.max(1, Math.ceil((data.count || 0) / 10))

  async function onDelete(id) {
    if (!confirm('Delete this task?')) return
    try {
      await api.delete(`/api/tasks/${id}/`)
      await load()
    } catch {
      setError('Delete failed')
    }
  }

  async function toggleComplete(task) {
    try {
      const nextCompleted = !task.completed
      await api.patch(`/api/tasks/${task.id}/`, {
        completed: nextCompleted,
        completed_percent: nextCompleted ? 100 : Math.min(99, task.completed_percent || 0)
      })
      await load()
    } catch {
      setError('Update failed')
    }
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <div className="h1">Dashboard</div>
          <div className="subtle">Signed in as <span className="mono">{user?.username}</span></div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/task/new')}>
          New Task
        </button>
      </div>

      <div className="card card-glass" style={{ marginBottom: 12 }}>
        <div className="grid-2">
          <div>
            <div className="label">Search</div>
            <input
              className="input"
              value={search}
              onChange={(e) => {
                setPage(1)
                setSearch(e.target.value)
              }}
              placeholder="Search by title or description"
            />
          </div>
          <div>
            <div className="label">Filter</div>
            <select
              className="select"
              value={status}
              onChange={(e) => {
                setPage(1)
                setStatus(e.target.value)
              }}
            >
              <option value="all">All</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card card-glass">
        {loading ? (
          <div className="subtle">Loading...</div>
        ) : error ? (
          <div className="error">{error}</div>
        ) : data.results.length === 0 ? (
          <div className="subtle">No tasks found.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th className="col-due">Due</th>
                  <th className="col-priority">Priority</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((t) => {
                  const s = statusInfo(t)
                  return (
                    <tr key={t.id}>
                      <td>
                        <div className="task-title">{t.title}</div>
                        {t.description ? <div className="subtle clamp-2">{t.description}</div> : null}
                      </td>
                      <td className="col-due">
                        <span className="mono">{t.due_date || '-'}</span>
                      </td>
                      <td className="col-priority">
                        <span className={`badge badge-${priorityVariant(t.priority)}`}>{priorityLabel(t.priority)}</span>
                      </td>
                      <td>
                        <div className="progress-row">
                          <ProgressBar value={t.completed_percent} />
                          <span className="mono subtle" style={{ minWidth: 44, textAlign: 'right' }}>
                            {t.completed_percent}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${s.variant}`}>{s.label}</span>
                      </td>
                      <td className="col-actions">
                        <div className="actions">
                          <Link className="btn btn-ghost btn-sm" to={`/task/edit/${t.id}`}>
                            Edit
                          </Link>
                          <button className="btn btn-ghost btn-sm" onClick={() => toggleComplete(t)}>
                            {t.completed ? 'Mark Pending' : 'Complete'}
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => onDelete(t.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="pager">
          <div className="subtle">
            {data.count ? (
              <>
                <span className="mono">{data.count}</span> tasks
                <span className="dot">·</span>
                Page <span className="mono">{page}</span> / <span className="mono">{totalPages}</span>
              </>
            ) : (
              <span className="mono">0</span>
            )}
          </div>
          <div className="pager-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => setPage(1)} disabled={page <= 1}>
              First
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
              Prev
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
              Next
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage(totalPages)} disabled={page >= totalPages}>
              Last
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
