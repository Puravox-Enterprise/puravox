import RevenueManager from './RevenueManager'
import type { Metadata } from 'next'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { requireAdmin } from '@/lib/auth-server'

export const metadata: Metadata = {
  title: 'Revenue Analytics',
}

export const dynamic = 'force-dynamic'

export default async function RevenuePage() {
  await requireAdmin('/admin/revenue')
  const { data: projects, error } = await supabaseAdmin
    .from('projects')
    .select('*')

  if (error) {
    console.error('Error fetching projects for revenue:', error)
  }

  const activeProjects = projects || []
  
  // Aggregate financial metrics statically in Indian Rupees (₹)
  let confirmedRevenue = 0
  let pipelineValue = 0

  activeProjects.forEach(proj => {
    const val = proj.value_inr || 0
    if (['Deployed', 'Closed'].includes(proj.phase)) {
      confirmedRevenue += val
    }
    if (['Discovery', 'Architecture', 'Development', 'QA'].includes(proj.phase)) {
      pipelineValue += val
    }
  })

  const invoices = activeProjects.map(proj => {
    const isPaid = ['Deployed', 'Closed'].includes(proj.phase)
    return {
      id: `INV-${(proj.project_id || '').split('-')[1] || '000'}`,
      client: proj.client,
      project: proj.title,
      amount: proj.value_inr || 0,
      status: isPaid ? 'Paid' : 'Pending' as 'Paid' | 'Pending',
      dueDate: proj.due_date,
    }
  })

  const avgProjectValue = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((acc, curr) => acc + (curr.value_inr || 0), 0) / activeProjects.length)
    : 0

  // Calculate revenue by phase
  const revByPhaseMap: Record<string, number> = {}
  activeProjects.forEach(proj => {
    if (!revByPhaseMap[proj.phase]) {
      revByPhaseMap[proj.phase] = 0
    }
    revByPhaseMap[proj.phase] += (proj.value_inr || 0)
  })

  const revenueByPhase = Object.entries(revByPhaseMap).map(([phase, totalUSD]) => ({
    phase,
    totalUSD
  })).sort((a, b) => b.totalUSD - a.totalUSD)

  const metrics = {
    confirmedRevenue,
    pipelineValue,
    avgProjectValue,
    projectCount: activeProjects.length,
    revenueByPhase,
  }

  return <RevenueManager metrics={metrics} invoices={invoices} />
}
