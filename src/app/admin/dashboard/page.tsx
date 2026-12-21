import type { Metadata } from 'next'
import RevenueChart  from '@/components/admin/RevenueChart'
import LeadsTable    from '@/components/admin/LeadsTable'
import ProjectStatus from '@/components/admin/ProjectStatus'
import ExportButton  from '@/components/admin/ExportButton'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { requireAdmin } from '@/lib/auth-server'

export const metadata: Metadata = { title: 'Dashboard' }

export const revalidate = 0 // always fetch fresh data for dashboard

export default async function DashboardPage() {
  await requireAdmin('/admin/dashboard')
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  // 1. Fetch live data from Supabase
  const { data: projectsData, error: projErr } = await supabaseAdmin
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  const { data: leadsData, error: leadsErr } = await supabaseAdmin
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })

  if (projErr) console.error('Error fetching projects:', projErr)
  if (leadsErr) console.error('Error fetching leads:', leadsErr)

  const projects = projectsData || []
  const leads = leadsData || []

  // 2. Compute dynamic KPIs
  
  // Active Projects (not 'Deployed' assuming Deployed == finished/closed in this context, or maybe we just count all that aren't 100% or closed)
  // Active Projects (exclude 'Deployed' and 'Closed')
  const activeProjects = projects.filter(p => p.phase !== 'Deployed' && p.phase !== 'Closed').length

  // New Leads (30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentLeads = leads.filter(l => new Date(l.created_at) >= thirtyDaysAgo).length

  // Pipeline Value (sum of all active project values)
  const pipelineValue = projects
    .filter(p => p.phase !== 'Deployed' && p.phase !== 'Closed')
    .reduce((sum, p) => sum + (p.value_inr || 0), 0)

  // Format currency helper
  const formatINR = (val: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val)

  // Calculate Revenue By Month for the current year based on due_date
  // (In a real app this might be invoice dates, but due_date is what we have)
  const currentYear = now.getFullYear()
  const revenueByMonth = new Array(12).fill(0)
  
  projects.forEach(p => {
    const dueDate = new Date(p.due_date)
    if (dueDate.getFullYear() === currentYear && p.value_inr) {
      revenueByMonth[dueDate.getMonth()] += Number(p.value_inr || 0)
    }
  })

  // Calculate Previous Month Revenue (closed projects with due date in previous month)
  const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1
  const lastMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear()
  
  const previousMonthRevenue = projects
    .filter(p => p.phase === 'Closed')
    .filter(p => {
      const d = new Date(p.due_date)
      return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear
    })
    .reduce((sum, p) => sum + (p.value_inr || 0), 0)

  /* ─── KPI Cards Data ─────────────────────────────────────────────────── */
  const KPIS = [
    {
      label:   'Previous Month Revenue',
      value:   formatINR(previousMonthRevenue),
      sub:     'From closed projects',
      icon: (
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label:   'Active Projects',
      value:   activeProjects.toString(),
      sub:     'In-flight engagements',
      icon: (
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      label:   'New Leads (30 days)',
      value:   recentLeads.toString(),
      sub:     'vs. prior 30 days',
      icon: (
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      label:   'Pipeline Value',
      value:   formatINR(pipelineValue),
      sub:     'Total value of active projects',
      icon: (
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
        </svg>
      ),
    },
  ]

  return (
    <div className="space-y-7 max-w-[1400px]">

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-adm-text">Dashboard</h1>
          <p className="text-sm text-adm-muted font-body mt-0.5">{dateStr}</p>
        </div>

        {/* Quick action */}
        <ExportButton
          kpis={{
            previousMonthRevenue,
            activeProjects,
            recentLeads,
            pipelineValue,
          }}
          projects={projects.map((p) => ({
            project_id: p.project_id,
            client: p.client,
            title: p.title,
            phase: p.phase,
            progress: p.progress,
            value_inr: p.value_inr,
          }))}
        />
      </div>

      {/* ── KPI grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPIS.map(({ label, value, sub, icon }) => (
          <div
            key={label}
            className="bg-adm-card border border-adm-border rounded-xl p-5 hover:border-adm-border/80 transition-colors"
          >
            {/* Top row */}
            <div className="flex items-start justify-between mb-4">
              <div className="w-9 h-9 rounded-lg bg-adm-accent/10 flex items-center justify-center text-adm-accent">
                {icon}
              </div>
            </div>

            <p className="font-display font-bold text-2xl text-adm-text tracking-tight">{value}</p>
            <p className="text-xs font-medium text-adm-text mt-0.5 font-body">{label}</p>
            <p className="text-[11px] text-adm-muted font-body mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* ── Revenue Chart (full width) ── */}
      <RevenueChart revenueByMonth={revenueByMonth} />

      {/* ── Bottom grid: Leads + Projects ── */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3">
          <LeadsTable initialLeads={leads} />
        </div>
        <div className="xl:col-span-2">
          <ProjectStatus initialProjects={projects.filter(p => p.phase !== 'Deployed' && p.phase !== 'Closed')} />
        </div>
      </div>

      {/* ── System status footer ── */}
      <div className="flex items-center gap-2 pt-2">
        <div className="w-1.5 h-1.5 rounded-full bg-adm-green animate-pulse" aria-hidden />
        <p className="text-xs text-adm-muted font-body">
          All systems operational — Last updated {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}
