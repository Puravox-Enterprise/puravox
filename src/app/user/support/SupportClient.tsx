'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface ProjectSummary {
  project_id: string
  title: string
  phase: string
}

interface SupportRequest {
  id: string
  project_id: string
  project_title: string
  title: string
  description: string
  priority: string
  status: string
  admin_response?: string | null
  created_at: string
}

export default function SupportClient() {
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [requests, setRequests] = useState<SupportRequest[]>([])
  const [loading, setLoading] = useState(true)

  const [projectId, setProjectId] = useState('')
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<'Normal' | 'Urgent'>('Normal')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const res = await fetch('/api/user/support', { cache: 'no-store' })
        if (!res.ok) return
        const data = (await res.json()) as {
          projects?: ProjectSummary[]
          changeRequests?: SupportRequest[]
        }
        if (!active) return
        const projList = data.projects || []
        setProjects(projList)
        setRequests(data.changeRequests || [])
        if (projList.length > 0) {
          setProjectId(projList[0].project_id)
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!projectId || !title.trim() || !description.trim()) return

    setSubmitting(true)
    setFeedback('')
    try {
      const res = await fetch('/api/user/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          title: title.trim(),
          priority,
          description: description.trim(),
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        changeRequest?: SupportRequest
        error?: string
      }
      if (!res.ok || !body.changeRequest) {
        setFeedback(body.error || 'Failed to submit request.')
        return
      }
      setRequests((prev) => [body.changeRequest!, ...prev])
      setTitle('')
      setDescription('')
      setPriority('Normal')
      setFeedback('Request submitted and Puravox Enterprise has been notified.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-adm-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-adm-text">
            Support &amp; Change Requests
          </h1>
          <p className="text-sm text-adm-muted font-body mt-1">
            Submit scope adjustments or support notes and track Puravox Enterprise responses across your projects.
          </p>
        </div>
        <Link
          href="/user/dashboard"
          className="text-xs font-semibold text-[#2563EB] hover:underline self-start sm:self-auto"
        >
          &larr; Back to Dashboard
        </Link>
      </div>

      {/* Quick Submit Form */}
      <div className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="font-display font-bold text-sm text-adm-text uppercase tracking-wider">
          New Change Request / Support Note
        </h2>

        {projects.length === 0 ? (
          <p className="text-sm text-adm-muted font-body">
            No active projects are assigned to your account yet. Start a new engagement via{' '}
            <Link href="/audit" className="text-[#2563EB] font-medium hover:underline">
              Architecture Audit
            </Link>
            .
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 font-body">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-sm text-adm-text focus:outline-none focus:border-adm-accent"
              >
                {projects.map((p) => (
                  <option key={p.project_id} value={p.project_id}>
                    {p.project_id} — {p.title}
                  </option>
                ))}
              </select>

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Request summary"
                className="px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-sm text-adm-text placeholder:text-adm-muted focus:outline-none focus:border-adm-accent"
              />

              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'Normal' | 'Urgent')}
                className="px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-sm text-adm-text focus:outline-none focus:border-adm-accent"
              >
                <option value="Normal">Priority: Normal</option>
                <option value="Urgent">Priority: Urgent</option>
              </select>
            </div>

            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the change or support requirement..."
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-sm text-adm-text placeholder:text-adm-muted focus:outline-none focus:border-adm-accent"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
              {feedback && <span className="text-xs text-[#2563EB] font-medium">{feedback}</span>}
            </div>
          </form>
        )}
      </div>

      {/* History */}
      <div className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm space-y-4">
        <h2 className="font-display font-bold text-sm text-adm-text uppercase tracking-wider">
          Request History ({requests.length})
        </h2>

        {requests.length === 0 ? (
          <p className="text-sm text-adm-muted font-body">
            No change requests submitted yet.
          </p>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-lg bg-adm-surface border border-adm-border/70 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/user/dashboard/project/${req.project_id}`}
                      className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                    >
                      {req.project_id} &bull; {req.project_title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="text-sm font-semibold text-adm-text">{req.title}</span>
                      {req.priority === 'Urgent' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                          Urgent
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white border border-slate-200 text-[#2563EB]">
                      {req.status}
                    </span>
                    <span className="text-[11px] text-adm-muted">
                      {new Date(req.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-adm-muted whitespace-pre-wrap">{req.description}</p>

                {req.admin_response && (
                  <div className="p-3 rounded-md bg-blue-50/70 border border-blue-200 text-xs text-[#0F172A]">
                    <span className="font-semibold text-[#2563EB]">Puravox Response: </span>
                    {req.admin_response}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
