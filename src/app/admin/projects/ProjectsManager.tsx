'use client'

import { useState } from 'react'
import Link from 'next/link'

type Phase = 'Discovery' | 'Architecture' | 'Development' | 'QA' | 'Deployed' | 'Closed'
type Health = 'On Track' | 'At Risk' | 'Delayed'

type Project = {
  _id:         string
  projectId:   string
  client:      string
  clientEmail?: string
  title:       string
  phase:       Phase
  progress:    number
  dueDate:     string
  teamSize:    number
  health:      Health
  valueINR?:   number
  notes?:      string
  scope?:      string
  pendingChangesCount?: number
}

type DeliverableItem = {
  id: string
  project_id: string
  title: string
  deliverable_type: string
  external_url: string | null
  media_asset_id: string | null
  status: string
}

interface ProjectsManagerProps {
  initialProjects: Project[]
  qualifiedLeads: Array<{
    id: string
    name: string
    company?: string
    email: string
    scope: string
    budget?: string
    message?: string
  }>
}

const PHASE_ORDER: Phase[] = ['Discovery', 'Architecture', 'Development', 'QA', 'Deployed', 'Closed']
const HEALTH_OPTIONS: Health[] = ['On Track', 'At Risk', 'Delayed']

const HEALTH_STYLES: Record<Health, string> = {
  'On Track': 'text-adm-green border-adm-green/20 bg-adm-green/10',
  'At Risk':  'text-adm-amber border-adm-amber/20 bg-adm-amber/10',
  'Delayed':  'text-adm-red border-adm-red/20 bg-adm-red/10',
}

const HEALTH_DOT: Record<Health, string> = {
  'On Track': 'bg-adm-green',
  'At Risk':  'bg-adm-amber',
  'Delayed':  'bg-adm-red',
}

export const PHASE_COLORS: Record<Phase, string> = {
  'Discovery': 'text-[#a855f7] bg-[#a855f7]/10 border-[#a855f7]/30',
  'Architecture': 'text-[#3b82f6] bg-[#3b82f6]/10 border-[#3b82f6]/30',
  'Development': 'text-[#f59e0b] bg-[#f59e0b]/10 border-[#f59e0b]/30',
  'QA': 'text-[#ec4899] bg-[#ec4899]/10 border-[#ec4899]/30',
  'Deployed': 'text-[#22c55e] bg-[#22c55e]/10 border-[#22c55e]/30',
  'Closed': 'text-[#64748b] bg-[#64748b]/10 border-[#64748b]/30'
}

export const PHASE_SOLID_COLORS: Record<Phase, string> = {
  'Discovery': 'bg-[#a855f7]',
  'Architecture': 'bg-[#3b82f6]',
  'Development': 'bg-[#f59e0b]',
  'QA': 'bg-[#ec4899]',
  'Deployed': 'bg-[#22c55e]',
  'Closed': 'bg-[#64748b]'
}

export default function ProjectsManager({ initialProjects, qualifiedLeads: initialLeads }: ProjectsManagerProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [qualifiedLeads, setQualifiedLeads] = useState(initialLeads)
  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null)
  const [editingProjId, setEditingProjId] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  // Deliverables & media uploader state (for editing existing projects)
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>([])
  const [loadingDeliverables, setLoadingDeliverables] = useState(false)
  const [delivTitle, setDelivTitle] = useState('')
  const [delivType, setDelivType] = useState<'link' | 'figma' | 'staging' | 'file'>('figma')
  const [delivUrl, setDelivUrl] = useState('')
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [delivFeedback, setDelivFeedback] = useState('')

  // Creation modal state
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newClient, setNewClient] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newScope, setNewScope] = useState('Web Application Development')
  const [newBudget, setNewBudget] = useState<number | string>(500000)
  const [newTeam, setNewTeam] = useState(2)
  const [newDue, setNewDue] = useState('2025-06-30')
  const [newHealth, setNewHealth] = useState<Health>('On Track')
  const [newNotes, setNewNotes] = useState('')
  const [newPhase, setNewPhase] = useState<Phase>('Discovery')
  const [newProgress, setNewProgress] = useState(0)

  // Filters
  const [filterPhase, setFilterPhase] = useState<Phase | 'All'>('All')
  const [filterHealth, setFilterHealth] = useState<Health | 'All'>('All')

  const filteredProjects = projects.filter(proj => {
    const matchesPhase = filterPhase === 'All' || proj.phase === filterPhase
    const matchesHealth = filterHealth === 'All' || proj.health === filterHealth
    return matchesPhase && matchesHealth
  })

  const fetchDeliverables = async (projectId: string) => {
    setLoadingDeliverables(true)
    setDelivFeedback('')
    try {
      const res = await fetch(`/api/admin/deliverables?projectId=${encodeURIComponent(projectId)}`)
      if (res.ok) {
        const data = (await res.json()) as { deliverables?: DeliverableItem[] }
        setDeliverables(data.deliverables || [])
      }
    } finally {
      setLoadingDeliverables(false)
    }
  }

  // Start editing a project with full modal
  const handleEditProject = (proj: Project) => {
    setEditingProjId(proj.projectId)
    setNewClient(proj.client)
    setNewEmail(proj.clientEmail || '')
    setNewTitle(proj.title)
    setNewScope(proj.scope || '')
    setNewBudget(proj.valueINR || 0)
    setNewDue(proj.dueDate || '')
    setNewTeam(proj.teamSize)
    setNewHealth(proj.health)
    setNewNotes(proj.notes || '')
    setNewPhase(proj.phase)
    setNewProgress(proj.progress)
    setDeliverables([])
    setShowCreateModal(true)
    void fetchDeliverables(proj.projectId)
  }

  // Handle deleting project via protected API
  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project? This cannot be undone.')) return

    setUpdating(true)
    const res = await fetch('/api/admin/projects', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: id }),
    })

    if (!res.ok) {
      alert('Failed to delete project')
      setUpdating(false)
      return
    }

    setProjects(prev => prev.filter(p => p.projectId !== id))
    setUpdating(false)
  }

  const handleAttachDeliverableLink = async () => {
    if (!editingProjId || !delivTitle.trim() || !delivUrl.trim()) {
      setDelivFeedback('Provide both deliverable title and URL.')
      return
    }
    setDelivFeedback('')
    const res = await fetch('/api/admin/deliverables', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: editingProjId,
        title: delivTitle.trim(),
        deliverableType: delivType,
        externalUrl: delivUrl.trim(),
        status: 'Ready',
      }),
    })
    const body = (await res.json().catch(() => ({}))) as { deliverable?: DeliverableItem; error?: string }
    if (!res.ok || !body.deliverable) {
      setDelivFeedback(body.error || 'Failed to attach deliverable.')
      return
    }
    setDeliverables(prev => [body.deliverable!, ...prev])
    setDelivTitle('')
    setDelivUrl('')
  }

  const handleUploadProofImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !editingProjId) return

    setUploadingMedia(true)
    setDelivFeedback('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('bucket', 'project-deliverables')
      formData.append('entityType', 'project')
      formData.append('entityId', editingProjId)
      formData.append('altText', delivTitle.trim() || `${editingProjId} deliverable proof`)

      const uploadRes = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      })
      const uploadBody = (await uploadRes.json().catch(() => ({}))) as {
        asset?: { id: string }
        error?: string
      }

      if (!uploadRes.ok || !uploadBody.asset?.id) {
        setDelivFeedback(uploadBody.error || 'Failed to upload image.')
        return
      }

      const attachRes = await fetch('/api/admin/deliverables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: editingProjId,
          title: delivTitle.trim() || file.name,
          deliverableType: 'file',
          mediaAssetId: uploadBody.asset.id,
          status: 'Ready',
        }),
      })
      const attachBody = (await attachRes.json().catch(() => ({}))) as {
        deliverable?: DeliverableItem
        error?: string
      }
      if (attachRes.ok && attachBody.deliverable) {
        setDeliverables(prev => [attachBody.deliverable!, ...prev])
        setDelivTitle('')
        setDelivFeedback('Image proof uploaded and attached.')
      } else {
        setDelivFeedback(attachBody.error || 'Uploaded, but failed to link deliverable.')
      }
    } finally {
      setUploadingMedia(false)
      e.target.value = ''
    }
  }

  const handleRemoveDeliverable = async (id: string) => {
    const res = await fetch('/api/admin/deliverables', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (res.ok) {
      setDeliverables(prev => prev.filter(d => d.id !== id))
    }
  }

  // Handle converting lead to project - Pre-fills the modal
  const handleConvertLead = (lead: any) => {
    let numericBudget = 0
    if (lead.budget) {
      const match = lead.budget.replace(/,/g, '').match(/\d+/)
      if (match) numericBudget = parseInt(match[0], 10)
    }

    setNewClient(lead.company || lead.name)
    setNewEmail(lead.email)
    setNewTitle(`${lead.scope} for ${lead.company || lead.name}`)
    setNewScope(lead.scope)
    setNewBudget(numericBudget)
    setNewNotes(lead.message || '')
    setNewPhase('Discovery')
    setNewProgress(0)
    
    // Default dates and health
    setNewDue(new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0])
    setNewTeam(1)
    setNewHealth('On Track')

    setConvertingLeadId(lead.id)
    setShowCreateModal(true)
  }

  // Create or Update project handler via protected API
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault()

    if (editingProjId) {
      const trimmedEmail = newEmail.trim()
      const res = await fetch('/api/admin/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: editingProjId,
          client: newClient,
          clientEmail: trimmedEmail,
          title: newTitle,
          scope: newScope,
          phase: newPhase,
          progress: newProgress,
          dueDate: newDue,
          teamSize: newTeam,
          health: newHealth,
          valueINR: Number(newBudget),
          notes: newNotes,
        }),
      })

      if (!res.ok) {
        alert('Failed to update project')
        return
      }

      setProjects(prev =>
        prev.map(p =>
          p.projectId === editingProjId
            ? {
                ...p,
                client: newClient,
                clientEmail: trimmedEmail,
                title: newTitle,
                scope: newScope,
                phase: newPhase,
                progress: newProgress,
                dueDate: newDue,
                teamSize: newTeam,
                health: newHealth,
                valueINR: Number(newBudget),
                notes: newNotes,
              }
            : p
        )
      )
      setEditingProjId(null)
      setShowCreateModal(false)
      return
    }

    if (!newClient.trim() || !newTitle.trim()) {
      alert('Please fill out all required fields.')
      return
    }

    const res = await fetch('/api/admin/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client: newClient,
        clientEmail: newEmail.trim(),
        title: newTitle,
        scope: newScope,
        phase: newPhase,
        progress: newProgress,
        dueDate: newDue,
        teamSize: newTeam,
        health: newHealth,
        valueINR: Number(newBudget),
        notes: newNotes,
        convertingLeadId: convertingLeadId || undefined,
      }),
    })

    const body = (await res.json().catch(() => ({}))) as {
      project?: {
        id: string
        project_id: string
        client: string
        client_email?: string | null
        title: string
        phase: Phase
        progress: number
        due_date: string
        team_size: number
        health: Health
        value_inr?: number
        notes?: string
        scope?: string
      }
      error?: string
    }

    if (!res.ok || !body.project) {
      alert(body.error || 'Failed to create project')
      return
    }

    const data = body.project
    const newProj: Project = {
      _id: data.id,
      projectId: data.project_id,
      client: data.client,
      clientEmail: data.client_email || '',
      title: data.title,
      phase: data.phase,
      progress: data.progress,
      dueDate: data.due_date,
      teamSize: data.team_size,
      health: data.health,
      valueINR: data.value_inr,
      notes: data.notes,
      scope: data.scope,
    }

    setProjects(prev => [newProj, ...prev])
    setShowCreateModal(false)

    if (convertingLeadId) {
      setQualifiedLeads(prev => prev.filter(l => l.id !== convertingLeadId))
      setConvertingLeadId(null)
    }

    // Reset Form fields
    setNewClient('')
    setNewEmail('')
    setNewTitle('')
    setNewScope('')
    setNewDue('')
    setNewTeam(1)
    setNewHealth('On Track')
    setNewBudget('')
    setNewNotes('')
  }

  return (
    <div className="space-y-7 max-w-[1400px] relative">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-adm-text">Projects</h1>
          <p className="text-sm text-adm-muted font-body mt-0.5">
            Monitor timelines, phases, team allocations, and project health metrics.
          </p>
        </div>

        {/* Create Project Trigger Button */}
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-adm-accent text-sm font-semibold text-white font-body hover:bg-adm-accent/80 transition-colors shadow-sm self-start sm:self-auto"
        >
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Create Project
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-adm-surface border border-adm-border p-4 rounded-xl">
        <div className="flex flex-wrap items-center gap-3">
          {/* Phase Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-adm-muted font-body">Phase:</span>
            <select
              value={filterPhase}
              onChange={(e) => setFilterPhase(e.target.value as Phase | 'All')}
              className="bg-adm-card border border-adm-border text-xs rounded-md px-2.5 py-1.5 font-body text-adm-text focus:outline-none"
            >
              <option value="All">All Phases</option>
              {PHASE_ORDER.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Health Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-adm-muted font-body">Health:</span>
            <select
              value={filterHealth}
              onChange={(e) => setFilterHealth(e.target.value as Health | 'All')}
              className="bg-adm-card border border-adm-border text-xs rounded-md px-2.5 py-1.5 font-body text-adm-text focus:outline-none"
            >
              <option value="All">All Health Statuses</option>
              {HEALTH_OPTIONS.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Qualified Leads Queue */}
      {qualifiedLeads.length > 0 && (
        <div className="bg-adm-surface border border-adm-accent/30 rounded-xl p-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-adm-accent mb-4 uppercase tracking-widest">
            Pending Qualified Leads ({qualifiedLeads.length})
          </h3>
          <div className="flex flex-col gap-3">
            {qualifiedLeads.map(lead => (
              <div key={lead.id} className="bg-adm-card border border-adm-border rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="font-body text-adm-text font-semibold text-sm">
                    {lead.name} <span className="text-adm-muted font-normal text-xs ml-1">({lead.email})</span>
                  </p>
                  <p className="font-body text-adm-muted text-xs mt-1">
                    <strong className="text-adm-text font-medium">{lead.scope}</strong> {lead.budget && `- ${lead.budget}`}
                  </p>
                </div>
                <button
                  onClick={() => handleConvertLead(lead)}
                  disabled={updating}
                  className="whitespace-nowrap px-4 py-2 rounded-md bg-adm-green/10 text-adm-green text-xs font-semibold hover:bg-adm-green hover:text-white transition-colors disabled:opacity-50"
                >
                  Convert to Project &rarr;
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredProjects.length === 0 ? (
          <div className="md:col-span-2 bg-adm-card border border-adm-border rounded-xl p-12 text-center text-adm-muted font-body">
            No projects match the active filters.
          </div>
        ) : (
          filteredProjects.map(proj => {
            const isEditing = editingProjId === proj.projectId
            const phaseIdx = PHASE_ORDER.indexOf(proj.phase)

            return (
              <div
                key={proj.projectId}
                className="bg-adm-card border border-adm-border rounded-xl p-6 flex flex-col justify-between hover:border-adm-border/80 transition-colors"
              >
                <div>
                  {/* Top Header Row */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[11px] font-medium text-adm-muted font-body">{proj.projectId}</span>
                        <span className="text-adm-border/50 text-xs">·</span>
                        <span className="text-[11px] text-adm-muted font-body">{proj.client}</span>
                      </div>
                      <h3 className="font-display font-bold text-adm-text text-base leading-snug">
                        {proj.title}
                      </h3>
                    </div>

                    {/* Health Status & Pending Changes Badges */}
                    {!isEditing && (
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {Boolean(proj.pendingChangesCount && proj.pendingChangesCount > 0) && (
                          <Link
                            href="/admin/changes"
                            className="px-2.5 py-0.5 rounded-full border border-amber-200 bg-amber-50 text-amber-700 text-[11px] font-semibold hover:bg-amber-100 transition-colors"
                          >
                            {proj.pendingChangesCount} Change{proj.pendingChangesCount === 1 ? '' : 's'}
                          </Link>
                        )}
                        <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold font-body ${HEALTH_STYLES[proj.health]}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${HEALTH_DOT[proj.health]}`} />
                          <span>{proj.health}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Timeline pipeline bar indicator */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-semibold text-adm-text font-body">
                            {proj.phase}
                          </span>
                          <span className={`text-xs font-bold font-body ${proj.progress >= 100 ? 'text-emerald-600' : 'text-[#2563EB]'}`}>
                            {proj.progress}%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${proj.progress >= 100 ? 'bg-emerald-600' : 'bg-[#2563EB]'}`}
                            style={{ width: `${Math.min(100, Math.max(0, proj.progress))}%` }}
                          />
                        </div>
                      </div>

                      {/* Phase pipeline markers */}
                      <div className="flex items-center gap-1 mb-4">
                        {PHASE_ORDER.slice(0, 5).map((phase, idx) => {
                          // eslint-disable-next-line security/detect-object-injection
                          const phaseColorClass = PHASE_SOLID_COLORS[phase]
                          return (
                            <div key={phase} className="flex items-center gap-1">
                              <div
                                className={`h-0.5 flex-1 rounded-full ${
                                  idx < phaseIdx
                                    ? phaseColorClass
                                    : idx === phaseIdx
                                    ? `${phaseColorClass} opacity-60`
                                    : 'bg-adm-border/50'
                                }`}
                                style={{ width: 42 }}
                              />
                              <div
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  idx < phaseIdx
                                    ? phaseColorClass
                                    : idx === phaseIdx
                                    ? `${phaseColorClass} ring-2 ring-opacity-30`
                                    : 'bg-adm-border/50'
                                }`}
                                title={phase}
                              />
                            </div>
                          )
                        })}
                      </div>
                </div>

                {/* Scope & Notes Full Visibility */}
                <div className="mb-2 mt-4 text-xs font-body text-adm-text border border-adm-border/50 rounded-lg p-3 bg-adm-surface/30">
                  <p className="mb-1"><strong className="text-adm-muted uppercase tracking-wider text-[10px]">Scope:</strong> {proj.scope || 'N/A'}</p>
                  <p className="whitespace-normal break-words"><strong className="text-adm-muted uppercase tracking-wider text-[10px]">Notes:</strong> {proj.notes || 'None'}</p>
                </div>

                {/* Bottom metadata row */}
                <div className="flex items-center justify-between pt-4 border-t border-adm-border/40 mt-2">
                  <div className="flex items-center gap-4 text-xs text-adm-muted font-body">
                    <span>
                      Due{' '}
                      {new Date(proj.dueDate).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {proj.teamSize} engineers
                    </span>
                    {proj.valueINR && (
                      <span className="font-bold text-adm-text">
                        ₹{proj.valueINR.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDeleteProject(proj.projectId)}
                      disabled={updating}
                      className="p-1 text-adm-muted hover:text-adm-red hover:bg-adm-red/10 rounded transition-colors disabled:opacity-50"
                      title="Delete Project"
                    >
                      <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleEditProject(proj)}
                      className="px-2.5 py-1 text-xs border border-adm-border rounded font-body hover:bg-white/5 hover:text-adm-accent hover:border-adm-accent/30 transition-all"
                    >
                      Update
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Create Project Modal Overlay */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-adm-card border border-adm-border rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-adm-border flex items-center justify-between">
              <h3 className="font-display font-bold text-adm-text text-base">
                {editingProjId ? `Edit Project (${editingProjId})` : 'Create New Project'}
              </h3>
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  setEditingProjId(null)
                  setConvertingLeadId(null)
                }}
                className="text-adm-muted hover:text-adm-text p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleCreateProject} className="p-6 space-y-4 font-body text-sm">
              <div className="grid grid-cols-2 gap-4">
                {/* Client Name */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Reliance Retail"
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                  />
                </div>

                {/* Project Title */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Analytics Portal"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                  />
                </div>
              </div>

              {/* Client Email (links project to Client Portal login) */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                  Client Portal Email
                </label>
                <input
                  type="email"
                  placeholder="client@company.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Service Scope */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Service Scope
                  </label>
                  <select
                    value={newScope}
                    onChange={(e) => setNewScope(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none"
                  >
                    <option value="Web Application Development">Web Development</option>
                    <option value="Mobile Application Development">Mobile Development</option>
                    <option value="SaaS Platform Architecture">SaaS Architecture</option>
                    <option value="API & Backend Systems">Backend Systems</option>
                    <option value="UI/UX Design & Prototyping">UI/UX Design</option>
                    <option value="DevOps & Cloud Infrastructure">Cloud & DevOps</option>
                  </select>
                </div>

                {/* Budget in INR */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Budget (INR ₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newBudget}
                    onChange={(e) => setNewBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Team Size */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Team Size (Engineers)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newTeam}
                    onChange={(e) => setNewTeam(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                  />
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newDue}
                    onChange={(e) => setNewDue(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none"
                  />
                </div>
              </div>

              {/* Phase, Progress, and Health */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Phase Select */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Project Phase
                  </label>
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value as Phase)}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                  >
                    {PHASE_ORDER.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                {/* Progress */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted">
                      Progress
                    </label>
                    <span className="text-xs font-bold text-adm-text">{newProgress}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={newProgress}
                    onChange={(e) => setNewProgress(Number(e.target.value))}
                    className="w-full h-2 mt-2 bg-adm-border rounded-lg appearance-none cursor-pointer accent-adm-accent"
                  />
                </div>
              </div>

              {/* Health Select */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                  Health Status
                </label>
                <div className="flex gap-2">
                  {HEALTH_OPTIONS.map(h => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setNewHealth(h)}
                      className={`flex-1 py-2 px-3 border rounded-lg text-xs font-semibold transition-all ${
                        newHealth === h
                          ? 'bg-adm-accent/15 text-adm-accent border-adm-accent'
                          : 'border-adm-border bg-adm-card text-adm-muted hover:text-adm-text hover:bg-white/5'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                  Project Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Enter initial scoping details..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                />
              </div>

              {/* Deliverables & Media Proofs (visible when editing an existing project) */}
              {editingProjId && (
                <div className="pt-4 border-t border-adm-border space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-adm-text">
                      Deliverables &amp; Media Proofs
                    </p>
                    <span className="text-[11px] text-adm-muted">
                      {loadingDeliverables ? 'Loading...' : `${deliverables.length} attached`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Label (e.g. Figma v2)"
                      value={delivTitle}
                      onChange={(e) => setDelivTitle(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-xs text-adm-text focus:outline-none focus:border-adm-accent/50"
                    />
                    <select
                      value={delivType}
                      onChange={(e) => setDelivType(e.target.value as 'link' | 'figma' | 'staging' | 'file')}
                      className="px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-xs text-adm-text focus:outline-none"
                    >
                      <option value="figma">Figma Design</option>
                      <option value="staging">Staging URL</option>
                      <option value="link">External Link</option>
                      <option value="file">Proof / Screenshot</option>
                    </select>
                    <input
                      type="url"
                      placeholder="https://... (for links)"
                      value={delivUrl}
                      onChange={(e) => setDelivUrl(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-xs text-adm-text focus:outline-none focus:border-adm-accent/50"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAttachDeliverableLink}
                      className="px-3 py-1.5 rounded-md bg-white/5 border border-adm-border text-xs font-semibold text-adm-text hover:border-adm-accent/50 transition-colors"
                    >
                      + Attach Link
                    </button>
                    <label className="px-3 py-1.5 rounded-md bg-adm-accent/15 border border-adm-accent/30 text-xs font-semibold text-adm-accent hover:bg-adm-accent/25 transition-colors cursor-pointer">
                      {uploadingMedia ? 'Uploading...' : 'Upload Image Proof (PNG/JPG/WebP)'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif"
                        disabled={uploadingMedia}
                        onChange={handleUploadProofImage}
                        className="hidden"
                      />
                    </label>
                    {delivFeedback && (
                      <span className="text-[11px] text-adm-muted">{delivFeedback}</span>
                    )}
                  </div>

                  {deliverables.length > 0 && (
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {deliverables.map((d) => (
                        <div
                          key={d.id}
                          className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-adm-surface border border-adm-border/60 text-xs"
                        >
                          <div className="min-w-0 flex items-center gap-2">
                            <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-adm-card text-adm-accent border border-adm-border">
                              {d.deliverable_type}
                            </span>
                            <span className="text-adm-text font-medium truncate">{d.title}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveDeliverable(d.id)}
                            className="text-adm-muted hover:text-adm-red text-[11px] shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-adm-border">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false)
                    setConvertingLeadId(null)
                  }}
                  className="px-4 py-2 text-xs border border-adm-border rounded-md font-semibold hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs bg-adm-accent text-white font-semibold rounded-md hover:bg-adm-accent/80 transition-colors shadow-sm"
                >
                  {editingProjId ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
