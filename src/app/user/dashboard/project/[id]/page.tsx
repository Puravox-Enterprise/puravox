'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

type Phase = 'Discovery' | 'Architecture' | 'Development' | 'QA' | 'Deployed' | 'Closed'
const PHASE_ORDER: Phase[] = ['Discovery', 'Architecture', 'Development', 'QA', 'Deployed', 'Closed']

const PHASE_SOLID_COLORS: Record<string, string> = {
  Discovery: 'bg-[#a855f7]',
  Architecture: 'bg-[#3b82f6]',
  Development: 'bg-[#f59e0b]',
  QA: 'bg-[#ec4899]',
  Deployed: 'bg-[#22c55e]',
  Closed: 'bg-[#64748b]',
}
const PHASE_BORDER_COLORS: Record<string, string> = {
  Discovery: 'border-[#a855f7]',
  Architecture: 'border-[#3b82f6]',
  Development: 'border-[#f59e0b]',
  QA: 'border-[#ec4899]',
  Deployed: 'border-[#22c55e]',
  Closed: 'border-[#64748b]',
}
const PHASE_TEXT_COLORS: Record<string, string> = {
  Discovery: 'text-[#a855f7]',
  Architecture: 'text-[#3b82f6]',
  Development: 'text-[#f59e0b]',
  QA: 'text-[#ec4899]',
  Deployed: 'text-[#22c55e]',
  Closed: 'text-[#64748b]',
}
const PHASE_SHADOW_COLORS: Record<string, string> = {
  Discovery: 'shadow-[0_0_15px_rgba(168,85,247,0.4)]',
  Architecture: 'shadow-[0_0_15px_rgba(59,130,246,0.4)]',
  Development: 'shadow-[0_0_15px_rgba(245,158,11,0.4)]',
  QA: 'shadow-[0_0_15px_rgba(236,72,153,0.4)]',
  Deployed: 'shadow-[0_0_15px_rgba(34,197,94,0.4)]',
  Closed: 'shadow-[0_0_15px_rgba(100,116,139,0.4)]',
}

interface ProjectRecord {
  project_id: string
  client: string
  title: string
  scope: string
  phase: Phase
  progress: number
  due_date: string
  team_size: number
  health: string
  value_inr: number
  notes?: string | null
}

interface DeliverableRecord {
  id: string
  title: string
  deliverable_type: string
  external_url: string | null
  signedUrl: string | null
  status: string
  created_at: string
  media_assets?: {
    alt_text?: string
    mime_type?: string
  } | null
}

interface MilestoneApprovalRecord {
  id: string
  phase: string
  status: string
  comment: string | null
  updated_at: string
}

interface ChangeRequestRecord {
  id: string
  title: string
  description: string
  priority?: string
  status: string
  admin_response?: string | null
  created_at: string
}

export default function ProjectDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [project, setProject] = useState<ProjectRecord | null>(null)
  const [deliverables, setDeliverables] = useState<DeliverableRecord[]>([])
  const [approvals, setApprovals] = useState<MilestoneApprovalRecord[]>([])
  const [changeRequests, setChangeRequests] = useState<ChangeRequestRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Lightbox preview for signed image deliverables
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null)

  // Milestone approval state
  const [approvalComment, setApprovalComment] = useState('')
  const [submittingApproval, setSubmittingApproval] = useState(false)
  const [approvalMsg, setApprovalMsg] = useState('')

  // Change request form state
  const [crTitle, setCrTitle] = useState('')
  const [crDescription, setCrDescription] = useState('')
  const [crPriority, setCrPriority] = useState<'Normal' | 'Urgent'>('Normal')
  const [submittingCr, setSubmittingCr] = useState(false)
  const [crMsg, setCrMsg] = useState('')

  const loadWorkspace = useCallback(async () => {
    try {
      const res = await fetch(`/api/user/projects/${encodeURIComponent(projectId)}`, {
        cache: 'no-store',
      })
      if (res.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/user/dashboard/project/${projectId}`)}`)
        return
      }
      const data = (await res.json()) as {
        project?: ProjectRecord
        deliverables?: DeliverableRecord[]
        milestoneApprovals?: MilestoneApprovalRecord[]
        changeRequests?: ChangeRequestRecord[]
        error?: string
      }
      if (!res.ok || !data.project) {
        setError(data.error || 'Project not found or you do not have permission to view it.')
      } else {
        setProject(data.project)
        setDeliverables(data.deliverables || [])
        setApprovals(data.milestoneApprovals || [])
        setChangeRequests(data.changeRequests || [])
      }
    } catch {
      setError('Unable to load project workspace.')
    } finally {
      setLoading(false)
    }
  }, [projectId, router])

  useEffect(() => {
    void loadWorkspace()
  }, [loadWorkspace])

  const handleMilestoneDecision = async (status: 'Approved' | 'Changes Requested') => {
    if (!project) return
    setSubmittingApproval(true)
    setApprovalMsg('')

    try {
      const res = await fetch(`/api/user/projects/${encodeURIComponent(projectId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'milestone_approval',
          phase: project.phase,
          status,
          comment: approvalComment,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        approval?: MilestoneApprovalRecord
        error?: string
      }
      if (!res.ok || !body.approval) {
        setApprovalMsg(body.error || 'Failed to submit milestone review.')
        return
      }
      setApprovals((prev) => {
        const filtered = prev.filter((a) => a.phase !== body.approval!.phase)
        return [body.approval!, ...filtered]
      })
      setApprovalComment('')
      setApprovalMsg(`Phase "${project.phase}" marked as ${status}.`)
    } finally {
      setSubmittingApproval(false)
    }
  }

  const handleSubmitChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!crTitle.trim() || !crDescription.trim()) return

    setSubmittingCr(true)
    setCrMsg('')

    try {
      const res = await fetch(`/api/user/projects/${encodeURIComponent(projectId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'change_request',
          title: crTitle.trim(),
          description: crDescription.trim(),
          priority: crPriority,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        changeRequest?: ChangeRequestRecord
        error?: string
      }
      if (!res.ok || !body.changeRequest) {
        setCrMsg(body.error || 'Failed to submit request.')
        return
      }
      setChangeRequests((prev) => [body.changeRequest!, ...prev])
      setCrTitle('')
      setCrDescription('')
      setCrPriority('Normal')
      setCrMsg('Request submitted to Puravox engineering.')
    } finally {
      setSubmittingCr(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-adm-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="max-w-2xl mx-auto mt-12 text-center bg-adm-surface border border-adm-border rounded-xl p-12">
        <h2 className="font-display font-bold text-xl text-adm-text mb-4">Access Denied</h2>
        <p className="text-adm-muted font-body mb-6">{error}</p>
        <Link href="/user/dashboard" className="text-adm-accent font-semibold hover:underline">
          &larr; Back to Dashboard
        </Link>
      </div>
    )
  }

  const phaseIdx = PHASE_ORDER.indexOf(project.phase)
  const currentApproval = approvals.find((a) => a.phase === project.phase)

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <Link
            href="/user/dashboard"
            className="text-xs font-semibold text-adm-muted hover:text-adm-text transition-colors mb-4 inline-flex items-center gap-1"
          >
            &larr; Back to Projects
          </Link>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-adm-muted bg-adm-surface px-2 py-1 rounded-md border border-adm-border/50">
              {project.project_id}
            </span>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md border ${
                project.health === 'On Track'
                  ? 'bg-adm-green/10 border-adm-green/30 text-adm-green'
                  : project.health === 'At Risk'
                    ? 'bg-adm-amber/10 border-adm-amber/30 text-adm-amber'
                    : 'bg-adm-red/10 border-adm-red/30 text-adm-red'
              }`}
            >
              {project.health}
            </span>
          </div>
          <h1 className="font-display font-bold text-3xl text-adm-text mt-3">{project.title}</h1>
        </div>

        <div className="bg-adm-surface border border-adm-border rounded-xl p-4 flex flex-col items-center justify-center min-w-[140px]">
          <span className="text-xs font-body text-adm-muted mb-1 uppercase tracking-widest font-semibold">
            Overall Progress
          </span>
          <span className={`text-3xl font-display font-bold ${PHASE_TEXT_COLORS[project.phase] || 'text-adm-accent'}`}>
            {project.progress}%
          </span>
        </div>
      </div>

      {/* Professional Project Pipeline & Percentage Bar */}
      <div className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-adm-muted font-body">Project Pipeline</p>
            <h3 className="font-display font-bold text-lg text-adm-text mt-0.5">
              {project.phase}
            </h3>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${
              project.progress >= 100
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-blue-50 text-[#2563EB] border-blue-200'
            }`}
          >
            {project.progress}% Complete
          </span>
        </div>

        {/* Smooth Overall Percentage Track */}
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              project.progress >= 100 ? 'bg-emerald-600' : 'bg-[#2563EB]'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, project.progress))}%` }}
          />
        </div>

        {/* Milestone Stepper */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[540px] grid grid-cols-6 gap-2 pt-1">
            {PHASE_ORDER.map((phase, idx) => {
              const isCompleted = idx < phaseIdx || (idx === phaseIdx && project.progress >= 100)
              const isCurrent = idx === phaseIdx && project.progress < 100

              return (
                <div key={phase} className="flex flex-col items-center text-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-colors ${
                      isCompleted
                        ? 'bg-[#2563EB] border-[#2563EB] text-white'
                        : isCurrent
                          ? 'bg-blue-50 border-[#2563EB] text-[#2563EB]'
                          : 'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    {isCompleted ? (
                      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      isCurrent
                        ? 'text-[#2563EB] font-semibold'
                        : isCompleted
                          ? 'text-[#0F172A]'
                          : 'text-[#64748B]'
                    }`}
                  >
                    {phase}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Specs & Live Deliverables */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-sm text-adm-text mb-4 uppercase tracking-widest border-b border-adm-border/50 pb-3">
              Specifications
            </h3>
            <ul className="space-y-4 font-body text-sm">
              <li>
                <span className="block text-[10px] uppercase font-bold text-adm-muted tracking-wider mb-0.5">
                  Service Scope
                </span>
                <span className="text-adm-text font-medium">{project.scope}</span>
              </li>
              <li>
                <span className="block text-[10px] uppercase font-bold text-adm-muted tracking-wider mb-0.5">
                  Target Delivery Date
                </span>
                <span className="text-adm-text font-medium">
                  {new Date(project.due_date).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </li>
              <li>
                <span className="block text-[10px] uppercase font-bold text-adm-muted tracking-wider mb-0.5">
                  Team Allocated
                </span>
                <span className="text-adm-text font-medium">{project.team_size} Engineers</span>
              </li>
              <li>
                <span className="block text-[10px] uppercase font-bold text-adm-muted tracking-wider mb-0.5">
                  Total Budget
                </span>
                <span className="text-adm-text font-medium">
                  ₹{Number(project.value_inr).toLocaleString('en-IN')}
                </span>
              </li>
            </ul>
          </div>

          {/* Live Deliverables & Signed Previews */}
          <div className="bg-adm-surface border border-adm-border rounded-xl p-6">
            <h3 className="font-display font-bold text-sm text-adm-text mb-2 uppercase tracking-widest">
              Deliverables &amp; Links
            </h3>
            <p className="text-xs text-adm-muted font-body mb-4">
              Verified design links, staging environments, and proof screenshots.
            </p>

            {deliverables.length === 0 ? (
              <div className="p-4 rounded-lg border border-dashed border-adm-border/70 text-xs text-adm-muted font-body text-center">
                No deliverables published yet. Assets will appear here as milestones complete.
              </div>
            ) : (
              <div className="space-y-3">
                {deliverables.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-adm-card rounded-lg border border-adm-border space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-adm-accent tracking-wider block">
                          {item.deliverable_type}
                        </span>
                        <span className="text-xs font-semibold text-adm-text truncate block">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-adm-green/10 text-adm-green border border-adm-green/20 shrink-0">
                        {item.status}
                      </span>
                    </div>

                    {item.signedUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewImage({ url: item.signedUrl!, title: item.title })}
                        className="relative w-full h-32 rounded-md overflow-hidden border border-adm-border/60 block group"
                      >
                        <Image
                          src={item.signedUrl}
                          alt={item.media_assets?.alt_text || item.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 320px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute bottom-1.5 right-1.5 text-[10px] bg-black/70 text-white px-2 py-0.5 rounded">
                          Preview
                        </span>
                      </button>
                    )}

                    {item.external_url && (
                      <a
                        href={item.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-adm-accent hover:underline"
                      >
                        Open Resource &rarr;
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Updates, Milestone Approval & Change Requests */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Updates */}
          <div className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-sm text-adm-text mb-6 uppercase tracking-widest flex items-center gap-2">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-adm-accent">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              Project Updates
            </h3>

            <div className="relative pl-6 border-l border-adm-border/60 space-y-8">
              {project.notes ? (
                <div className="relative">
                  <div className="absolute -left-[31px] w-3 h-3 bg-adm-accent rounded-full ring-4 ring-adm-card" />
                  <p className="text-[10px] font-bold uppercase tracking-wider text-adm-muted mb-1">
                    Latest Update
                  </p>
                  <div className="bg-adm-surface border border-adm-border/50 p-4 rounded-lg">
                    <p className="text-sm font-body text-adm-text whitespace-normal break-words">
                      {project.notes}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute -left-[31px] w-3 h-3 bg-adm-border rounded-full ring-4 ring-adm-card" />
                  <p className="text-[10px] font-bold uppercase tracking-wider text-adm-muted mb-1">
                    Project Initialized
                  </p>
                  <p className="text-sm font-body text-adm-muted">
                    Welcome! Your project has been officially logged into our system. Our team is currently reviewing the specifications and will post the first update soon.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Milestone Approval */}
          <div className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-sm text-adm-text uppercase tracking-widest">
                  Phase Sign-Off ({project.phase})
                </h3>
                <p className="text-xs text-adm-muted font-body mt-0.5">
                  Review current phase deliverables and record your formal sign-off.
                </p>
              </div>
              {currentApproval && (
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-md border self-start ${
                    currentApproval.status === 'Approved'
                      ? 'bg-adm-green/10 text-adm-green border-adm-green/30'
                      : 'bg-adm-amber/10 text-adm-amber border-adm-amber/30'
                  }`}
                >
                  {currentApproval.status}
                </span>
              )}
            </div>

            <textarea
              rows={2}
              value={approvalComment}
              onChange={(e) => setApprovalComment(e.target.value)}
              placeholder="Optional sign-off notes or feedback for this phase..."
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-sm text-adm-text font-body placeholder:text-adm-muted focus:outline-none focus:border-adm-accent"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={submittingApproval}
                onClick={() => handleMilestoneDecision('Approved')}
                className="px-4 py-2 rounded-lg bg-adm-green/15 border border-adm-green/30 text-adm-green text-xs font-semibold hover:bg-adm-green hover:text-white transition-colors disabled:opacity-50"
              >
                Approve {project.phase} Phase
              </button>
              <button
                type="button"
                disabled={submittingApproval}
                onClick={() => handleMilestoneDecision('Changes Requested')}
                className="px-4 py-2 rounded-lg bg-adm-amber/15 border border-adm-amber/30 text-adm-amber text-xs font-semibold hover:bg-adm-amber hover:text-white transition-colors disabled:opacity-50"
              >
                Request Revisions
              </button>
              {approvalMsg && <span className="text-xs text-adm-muted">{approvalMsg}</span>}
            </div>

            {approvals.length > 0 && (
              <div className="pt-3 border-t border-adm-border/50 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-adm-muted">
                  Approval History
                </p>
                {approvals.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-start justify-between gap-3 text-xs bg-adm-surface/60 border border-adm-border/50 rounded-lg px-3 py-2"
                  >
                    <div>
                      <span className="font-semibold text-adm-text">{app.phase}</span>
                      <span className="text-adm-muted ml-2">— {app.status}</span>
                      {app.comment && <p className="text-adm-muted mt-0.5">{app.comment}</p>}
                    </div>
                    <span className="text-[11px] text-adm-muted shrink-0">
                      {new Date(app.updated_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Change Request / Support Note Form */}
          <div className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="font-display font-bold text-sm text-adm-text uppercase tracking-widest">
                Change Requests &amp; Support Notes
              </h3>
              <p className="text-xs text-adm-muted font-body mt-0.5">
                Log feature requests, scope adjustments, or technical support notes directly to your project queue.
              </p>
            </div>

            <form onSubmit={handleSubmitChangeRequest} className="space-y-3 font-body">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={crTitle}
                  onChange={(e) => setCrTitle(e.target.value)}
                  placeholder="Request summary (e.g. Add CSV export)"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-sm text-adm-text placeholder:text-adm-muted focus:outline-none focus:border-adm-accent"
                />
                <select
                  value={crPriority}
                  onChange={(e) => setCrPriority(e.target.value as 'Normal' | 'Urgent')}
                  className="px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-sm text-adm-text focus:outline-none focus:border-adm-accent"
                >
                  <option value="Normal">Priority: Normal</option>
                  <option value="Urgent">Priority: Urgent</option>
                </select>
              </div>
              <textarea
                rows={2}
                required
                value={crDescription}
                onChange={(e) => setCrDescription(e.target.value)}
                placeholder="Describe the change or support requirement..."
                className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-sm text-adm-text placeholder:text-adm-muted focus:outline-none focus:border-adm-accent"
              />
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submittingCr}
                  className="px-4 py-2 rounded-lg bg-adm-accent text-white text-xs font-semibold hover:bg-adm-accent/90 transition-colors disabled:opacity-50"
                >
                  {submittingCr ? 'Submitting...' : 'Submit Request'}
                </button>
                {crMsg && <span className="text-xs text-adm-muted">{crMsg}</span>}
              </div>
            </form>

            {/* Submitted Change Requests History */}
            <div className="pt-4 border-t border-adm-border/50 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-adm-muted">
                Submitted Change Requests ({changeRequests.length})
              </p>

              {changeRequests.length === 0 ? (
                <p className="text-xs text-adm-muted font-body">
                  No change requests submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {changeRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 rounded-lg bg-adm-surface border border-adm-border/60 space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="text-xs font-semibold text-adm-text">{req.title}</span>
                          {req.priority === 'Urgent' && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                              Urgent
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-[#2563EB]">
                            {req.status}
                          </span>
                          <span className="text-[10px] text-adm-muted">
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
                        <div className="p-2.5 rounded-md bg-blue-50/60 border border-blue-200/80 text-xs text-[#0F172A]">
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
        </div>
      </div>

      {/* Lightbox Modal for Signed Deliverable Preview */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-adm-card border border-adm-border rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3 border-b border-adm-border flex items-center justify-between">
              <p className="text-sm font-display font-semibold text-adm-text">{previewImage.title}</p>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="text-xs text-adm-muted hover:text-adm-text px-2 py-1"
              >
                Close
              </button>
            </div>
            <div className="relative w-full h-[65vh] bg-black/40">
              <Image
                src={previewImage.url}
                alt={previewImage.title}
                fill
                sizes="(max-width: 1024px) 100vw, 768px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
