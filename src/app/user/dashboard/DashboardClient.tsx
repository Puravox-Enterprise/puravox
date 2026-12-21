'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type Project = {
  project_id: string
  client: string
  title: string
  phase: string
  progress: number
  due_date: string
  health: string
}

type PendingLead = {
  id: string
  name: string
  scope: string
  budget?: string
  status: string
  created_at: string
}

const HEALTH_STYLES: Record<string, string> = {
  'On Track': 'text-adm-green border-adm-green/20 bg-adm-green/10',
  'At Risk':  'text-adm-amber border-adm-amber/20 bg-adm-amber/10',
  'Delayed':  'text-adm-red border-adm-red/20 bg-adm-red/10',
}

const HEALTH_DOT: Record<string, string> = {
  'On Track': 'bg-adm-green',
  'At Risk':  'bg-adm-amber',
  'Delayed':  'bg-adm-red',
}

const PHASE_SOLID_COLORS: Record<string, string> = {
  'Discovery': 'bg-[#a855f7]',
  'Architecture': 'bg-[#3b82f6]',
  'Development': 'bg-[#f59e0b]',
  'QA': 'bg-[#ec4899]',
  'Deployed': 'bg-[#22c55e]',
  'Closed': 'bg-[#64748b]'
}

const PHASE_TEXT_COLORS: Record<string, string> = {
  'Discovery': 'text-[#a855f7]',
  'Architecture': 'text-[#3b82f6]',
  'Development': 'text-[#f59e0b]',
  'QA': 'text-[#ec4899]',
  'Deployed': 'text-[#22c55e]',
  'Closed': 'text-[#64748b]'
}

export default function DashboardClient() {
  const [projects, setProjects] = useState<Project[]>([])
  const [pendingLeads, setPendingLeads] = useState<PendingLead[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('Client')

  useEffect(() => {
    let active = true
    const fetchUserDashboard = async () => {
      try {
        const res = await fetch('/api/user/dashboard', { cache: 'no-store' })
        if (!res.ok) {
          if (active) setLoading(false)
          return
        }
        const data = (await res.json()) as {
          projects?: Project[]
          pendingLeads?: PendingLead[]
          userName?: string
        }
        if (active) {
          setProjects(data.projects || [])
          setPendingLeads(data.pendingLeads || [])
          if (data.userName) setUserName(data.userName)
        }
      } catch (err) {
        console.error('Failed to load client dashboard:', err)
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchUserDashboard()
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-adm-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="font-display font-bold text-3xl text-adm-text">Welcome back, {userName}</h1>
        <p className="text-adm-muted font-body mt-2">Here is a quick overview of your active projects.</p>
      </div>

      {projects.length === 0 && pendingLeads.length === 0 ? (
        <div className="bg-adm-surface border border-adm-border rounded-xl p-12 text-center mt-8 shadow-sm">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-adm-muted">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-adm-text mb-2 font-display">No active projects found</h2>
          <p className="text-adm-muted font-body max-w-md mx-auto mb-6">
            You currently do not have any projects assigned to your account. Ready to begin?
          </p>
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 bg-adm-accent hover:bg-adm-accent/90 text-white px-6 py-2.5 rounded-lg text-sm font-semibold font-body transition-colors"
          >
            Start a Project
          </Link>
        </div>
      ) : (
        <>
          {/* Pending Qualified Leads Queue */}
          {pendingLeads.length > 0 && (
            <div className="bg-adm-surface border border-adm-border rounded-xl p-6 shadow-sm mb-8">
              <h3 className="font-display font-bold text-sm text-adm-text mb-4 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-adm-amber animate-pulse" />
                Pending Review ({pendingLeads.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingLeads.map((lead: any) => (
                  <div key={lead.id} className="bg-adm-card border border-adm-border border-dashed rounded-lg p-5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-adm-muted mb-1 font-body">
                      {lead.status === 'Qualified' ? 'Qualified Lead' : 'Pending Inquiry'}
                    </p>
                    <h4 className="font-display font-bold text-base text-adm-text mb-1 flex justify-between items-start">
                      <span>{lead.scope}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-adm-surface border border-adm-border/50 text-adm-muted">
                        WAITING
                      </span>
                    </h4>
                    <p className="text-xs text-adm-muted font-body mb-3">
                      {lead.status === 'Qualified' 
                        ? 'We are currently reviewing your project requirements and will convert this into an active project shortly.'
                        : 'Your inquiry has been received! Our team is reviewing your requirements and will reach out shortly.'}
                    </p>
                    <div className="w-full bg-adm-surface rounded-full h-1.5 overflow-hidden">
                      <div className="bg-adm-amber h-1.5 rounded-full w-1/3 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Projects */}
          {projects.filter(p => p.phase !== 'Deployed' && p.phase !== 'Closed').length > 0 && (
            <div id="active-projects" className="scroll-mt-24">
              <h3 className="font-display font-bold text-sm text-adm-text mb-4 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-adm-green" />
                Active Projects ({projects.filter(p => p.phase !== 'Deployed' && p.phase !== 'Closed').length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.filter(p => p.phase !== 'Deployed' && p.phase !== 'Closed').map((proj) => (
                  <div key={proj.project_id} className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm hover:border-adm-border/80 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-adm-muted mb-1 font-body">
                          {proj.project_id}
                        </p>
                        <h3 className="font-display font-bold text-lg text-adm-text leading-tight">
                          {proj.title}
                        </h3>
                      </div>
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold font-body ${HEALTH_STYLES[proj.health] || 'text-adm-muted border-adm-border'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${HEALTH_DOT[proj.health] || 'bg-adm-muted'}`} />
                        <span>{proj.health}</span>
                      </div>
                    </div>

                    <div className="mb-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-adm-text font-body">
                          {proj.phase}
                        </span>
                        <span className={`text-xs font-bold font-body ${proj.progress >= 100 ? 'text-emerald-600' : 'text-[#2563EB]'}`}>
                          {proj.progress}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ease-out ${proj.progress >= 100 ? 'bg-emerald-600' : 'bg-[#2563EB]'}`}
                          style={{ width: `${Math.min(100, Math.max(0, proj.progress))}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-adm-border/40 flex items-center justify-between">
                      <span className="text-xs text-adm-muted font-body">
                        Target Delivery: <strong className="text-adm-text ml-1">{new Date(proj.due_date).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}</strong>
                      </span>
                      <Link 
                        href={`/user/dashboard/project/${proj.project_id}`}
                        className="text-xs font-semibold text-adm-accent hover:underline transition-colors"
                      >
                        View Details &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed Projects */}
          {projects.filter(p => p.phase === 'Deployed' || p.phase === 'Closed').length > 0 && (
            <div className="mt-8">
              <h3 className="font-display font-bold text-sm text-adm-text mb-4 uppercase tracking-widest flex items-center gap-2 opacity-70">
                <span className="w-2 h-2 rounded-full bg-adm-muted" />
                Completed Projects ({projects.filter(p => p.phase === 'Deployed' || p.phase === 'Closed').length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-70">
                {projects.filter(p => p.phase === 'Deployed' || p.phase === 'Closed').map((proj) => (
                  <div key={proj.project_id} className="bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm hover:border-adm-border/80 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-adm-muted mb-1 font-body">
                          {proj.project_id}
                        </p>
                        <h3 className="font-display font-bold text-lg text-adm-text leading-tight">
                          {proj.title}
                        </h3>
                      </div>
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold font-body ${HEALTH_STYLES[proj.health] || 'text-adm-muted border-adm-border'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${HEALTH_DOT[proj.health] || 'bg-adm-muted'}`} />
                        <span>{proj.health}</span>
                      </div>
                    </div>

                    <div className="mb-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-adm-text font-body">
                          {proj.phase}
                        </span>
                        <span className={`text-xs font-bold font-body ${proj.progress >= 100 ? 'text-emerald-600' : 'text-[#2563EB]'}`}>
                          {proj.progress}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ease-out ${proj.progress >= 100 ? 'bg-emerald-600' : 'bg-[#2563EB]'}`}
                          style={{ width: `${Math.min(100, Math.max(0, proj.progress))}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-adm-border/40 flex items-center justify-between">
                      <span className="text-xs text-adm-muted font-body">
                        Target Delivery: <strong className="text-adm-text ml-1">{new Date(proj.due_date).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}</strong>
                      </span>
                      <Link 
                        href={`/user/dashboard/project/${proj.project_id}`}
                        className="text-xs font-semibold text-adm-accent hover:underline transition-colors"
                      >
                        View Details &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
