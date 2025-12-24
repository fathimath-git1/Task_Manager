import React from 'react'

export default function ProgressBar({ value }) {
  const v = Math.max(0, Math.min(100, Number(value || 0)))
  return (
    <div className="progress" title={`${v}%`} aria-label={`Progress ${v}%`}>
      <div className="progress-fill" style={{ width: `${v}%` }} />
    </div>
  )
}
