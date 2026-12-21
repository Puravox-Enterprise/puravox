'use client'

import { useState } from 'react'

interface ChangeRequestItem {
  id: string
  project_id: string
  project_title: string
  client_name: string
  client_email: string
  title: string
  description: string
  priority: string
  status: string
  admin_response?: string | null
  created_at: string
}

interface RevisionApprovalItem {
  id: string
  project_id: string
  project_title: string
  client_name: string
  client_email: string
  phase: string
  status: string
  comment: string | null
  updated_at: string
}

interface ChangesManagerProps {
  initialRequests: ChangeRequestItem[]
  initialApprovals: RevisionApprovalItem[]
}

const STATUS_BADGE: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Open: 'bg-amber-50 text-amber-700 border-amber-200',
  'In Review': 'bg-blue-50 text-[#2563EB] border-blue-200',
  'In Progress': 'bg-blue-50 text-[#2563EB] border-blue-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

export default function ChangesManager({
  initialRequests,
  initialApprovals,
}: ChangesManagerProps) {
  const [requests, setRequests] = useState<ChangeRequestItem[]>(initialRequests)
  const [approvals, setApprovals] = useState<RevisionApprovalItem[]>(initialApprovals)
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [priorityFilter, setPriorityFilter] = useState<string>('All')
  const [draftStatus, setDraftStatus] = useState<Record<string, string>>({})
  const [draftResponse, setDraftResponse] = useState<Record<string, string>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string>('')

  const filteredRequests = requests.filter((req) => {
    const normalizedStatus =
      req.status === 'Open' ? 'Pending' : req.status === 'In Progress' ? 'In Review' : req.status
    const matchStatus =
      statusFilter === 'All' || normalizedStatus === statusFilter || req.status === statusFilter
    const matchPriority = priorityFilter === 'All' || req.priority === priorityFilter
    return matchStatus && matchPriority
  })

  const handleSaveChangeRequest = async (item: ChangeRequestItem) => {
    const nextStatus =
      draftStatus[item.id] ??
      (item.status === 'Open'
        ? 'Pending'
        : item.status === 'In Progress'
          ? 'In Review'
          : item.status)
    const nextResponse =
      draftResponse[item.id] ?? (item.admin_response || '')

    setSavingId(item.id)
    setFeedback('')

    try {
      const res = await fetch('/api/admin/changes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'change_request',
          id: item.id,
          status: nextStatus,
          adminResponse: nextResponse,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        item?: { status: string; admin_response: string | null }
        error?: string
      }

      if (!res.ok || !body.item) {
        setFeedback(body.error || 'Failed to save update.')
        return
      }

      setRequests((prev) =>
        prev.map((r) =>
          r.id === item.id
            ? {
                ...r,
                status: body.item!.status,
                admin_response: body.item!.admin_response,
              }
            : r
        )
      )
      setFeedback(`Updated "${item.title}" and notified ${item.client_email}.`)
    } finally {
      setSavingId(null)
    }
  }

  const handleResolveApproval = async (
    approval: RevisionApprovalItem,
    nextStatus: 'Approved' | 'Pending'
  ) => {
    setSavingId(approval.id)
    setFeedback('')

    try {
      const res = await fetch('/api/admin/changes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'milestone_approval',
          id: approval.id,
          status: nextStatus,
        }),
      })

      if (!res.ok) {
        setFeedback('Failed to update phase review.')
        return
      }

      setApprovals((prev) => prev.filter((a) => a.id !== approval.id))
      setFeedback(
        `Updated ${approval.phase} review on ${approval.project_id} to ${nextStatus}.`
      )
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="space-y-8 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-adm-text">
            Changes Requested
          </h1>
          <p className="text-sm text-adm-muted font-body mt-0.5">
            Review client change requests, support notes, and phase revision flags.
          </p>
        </div>
        {feedback && (
          <p className="text-xs font-medium text-[#2563EB] bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg">
            {feedback}
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-adm-surface border border-adm-border p-4 rounded-xl">
        <div className="flex items-center gap-2">
          <span className="text-xs text-adm-muted font-body">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-adm-card border border-adm-border text-xs rounded-md px-2.5 py-1.5 font-body text-adm-text focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Review">In Review</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-adm-muted font-body">Priority:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-adm-card border border-adm-border text-xs rounded-md px-2.5 py-1.5 font-body text-adm-text focus:outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="Normal">Normal</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>
      </div>

      {/* Phase Revision Flags */}
      {approvals.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display font-bold text-sm text-adm-text uppercase tracking-wider">
            Phase Revision Flags ({approvals.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {approvals.map((app) => (
              <div
                key={app.id}
                className="bg-adm-card border border-amber-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-adm-muted">
                      {app.project_id} &bull; {app.client_name}
                    </p>
                    <h3 className="font-display font-bold text-sm text-adm-text mt-0.5">
                      {app.project_title} — {app.phase} Phase
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                    Changes Requested
                  </span>
                </div>
                {app.comment && (
                  <p className="text-xs text-adm-muted bg-adm-surface border border-adm-border rounded-lg p-3">
                    {app.comment}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={savingId === app.id}
                    onClick={() => void handleResolveApproval(app, 'Approved')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
                  >
                    Mark Approved
                  </button>
                  <button
                    type="button"
                    disabled={savingId === app.id}
                    onClick={() => void handleResolveApproval(app, 'Pending')}
                    className="px-3 py-1.5 rounded-lg border border-adm-border bg-adm-surface text-adm-text text-xs font-medium hover:border-adm-accent transition-colors disabled:opacity-50"
                  >
                    Reset to Pending
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Client Change Requests */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-sm text-adm-text uppercase tracking-wider">
          Client Change Requests ({filteredRequests.length})
        </h2>

        {filteredRequests.length === 0 ? (
          <div className="bg-adm-card border border-adm-border rounded-xl p-10 text-center text-sm text-adm-muted">
            No change requests match the active filters.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((item) => {
              const currentStatus =
                draftStatus[item.id] ??
                (item.status === 'Open'
                  ? 'Pending'
                  : item.status === 'In Progress'
                    ? 'In Review'
                    : item.status)
              const currentResp =
                draftResponse[item.id] ?? (item.admin_response || '')

              return (
                <div
                  key={item.id}
                  className="bg-adm-card border border-adm-border rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-adm-muted mb-1">
                        <span className="font-semibold text-adm-text">{item.project_id}</span>
                        <span>&bull;</span>
                        <span>{item.project_title}</span>
                        <span>&bull;</span>
                        <span>{item.client_email}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-base text-adm-text">
                          {item.title}
                        </h3>
                        {item.priority === 'Urgent' && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                            Urgent
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border ${
                          STATUS_BADGE[item.status] || 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="text-[11px] text-adm-muted">
                        {new Date(item.created_at).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#475569] bg-adm-surface border border-adm-border rounded-lg p-3.5 whitespace-pre-wrap">
                    {item.description}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-adm-muted mb-1">
                        Update Status
                      </label>
                      <select
                        value={currentStatus}
                        onChange={(e) =>
                          setDraftStatus((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-xs text-adm-text focus:outline-none focus:border-adm-accent"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Review">In Review</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-adm-muted mb-1">
                        Admin Response (sent to client)
                      </label>
                      <textarea
                        rows={2}
                        value={currentResp}
                        onChange={(e) =>
                          setDraftResponse((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        placeholder="Add timeline, scope note, or resolution update..."
                        className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-xs text-adm-text placeholder:text-adm-muted focus:outline-none focus:border-adm-accent"
                      />
                    </div>

                    <div className="md:pt-5">
                      <button
                        type="button"
                        disabled={savingId === item.id}
                        onClick={() => void handleSaveChangeRequest(item)}
                        className="w-full px-4 py-2.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-50"
                      >
                        {savingId === item.id ? 'Saving...' : 'Save & Notify Client'}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
