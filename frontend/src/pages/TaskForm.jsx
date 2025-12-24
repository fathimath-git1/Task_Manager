import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { api } from '../api/client'

const emptyTask = {
  title: '',
  description: '',
  due_date: '',
  priority: 'medium',
  completed_percent: 0,
  completed: false
}

export default function TaskForm() {
  const { id } = useParams()
  const isEdit = useMemo(() => !!id, [id])
  const navigate = useNavigate()

  const [task, setTask] = useState(emptyTask)
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    ;(async () => {
      try {
        const res = await api.get(`/api/tasks/${id}/`)
        const t = res.data
        setTask({
          title: t.title || '',
          description: t.description || '',
          due_date: t.due_date || '',
          priority: t.priority || 'medium',
          completed_percent: t.completed_percent ?? 0,
          completed: !!t.completed
        })
      } catch {
        setError('Failed to load task')
      } finally {
        setLoading(false)
      }
    })()
  }, [id, isEdit])

  function setField(key, value) {
    setTask((t) => ({ ...t, [key]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = {
        ...task,
        completed_percent: Number(task.completed_percent || 0)
      }

      if (isEdit) {
        await api.patch(`/api/tasks/${id}/`, payload)
      } else {
        await api.post('/api/tasks/', payload)
      }

      navigate('/dashboard')
    } catch (err) {
      const data = err?.response?.data
      const msg = (data && JSON.stringify(data)) || 'Save failed'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container">
      <div className="form-shell">
        <div className="page-head">
          <div>
            <div className="h1">{isEdit ? 'Edit Task' : 'New Task'}</div>
            <div className="subtle">Fields: title, description, due date, priority, completed %</div>
          </div>
          <Link className="btn btn-ghost" to="/dashboard">
            Back
          </Link>
        </div>

        <div className="card card-glass">
          {loading ? (
            <div className="subtle">Loading...</div>
          ) : (
            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <div className="field">
                  <div className="label">Title</div>
                  <input
                    className="input"
                    value={task.title}
                    onChange={(e) => setField('title', e.target.value)}
                    placeholder="e.g. Finish weekly review"
                    required
                  />
                </div>
                <div className="field">
                  <div className="label">Due date</div>
                  <input className="input" type="date" value={task.due_date} onChange={(e) => setField('due_date', e.target.value)} />
                </div>
              </div>

              <div style={{ marginTop: 14 }} className="field">
                <div className="label">Description</div>
                <textarea
                  className="textarea"
                  value={task.description}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Optional details to help you execute..."
                />
              </div>

              <div className="form-grid" style={{ marginTop: 14 }}>
                <div className="field">
                  <div className="label">Priority</div>
                  <select className="select" value={task.priority} onChange={(e) => setField('priority', e.target.value)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="field">
                  <div className="label">Completed %</div>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max="100"
                    value={task.completed_percent}
                    onChange={(e) => setField('completed_percent', e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <label className="check">
                  <input type="checkbox" checked={task.completed} onChange={(e) => setField('completed', e.target.checked)} />
                  <span style={{ fontWeight: 700 }}>Mark completed</span>
                  <span className="subtle">(sets to 100%)</span>
                </label>
              </div>

              {error ? <div className="error" style={{ marginTop: 12 }}>{error}</div> : null}

              <div className="form-footer">
                <button className="btn btn-primary btn-wide" type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
