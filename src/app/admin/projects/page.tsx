import ProjectsManager from './ProjectsManager'
import type { Metadata } from 'next'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { requireAdmin } from '@/lib/auth-server'

export const metadata: Metadata = {
  title: 'Projects Portfolio',
}

export const dynamic = 'force-dynamic'

export default async function ProjectsPage() {
  await requireAdmin('/admin/projects')
  const { data: projects, error } = await supabaseAdmin
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching projects:', error)
  }

  const [{ data: leads }, { data: openChanges }, { data: revisionApprovals }] = await Promise.all([
    supabaseAdmin
      .from('leads')
      .select('*')
      .eq('status', 'Qualified')
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('change_requests')
      .select('project_id, status')
      .neq('status', 'Resolved'),
    supabaseAdmin
      .from('milestone_approvals')
      .select('project_id')
      .eq('status', 'Changes Requested'),
  ])

  const changeCountMap = new Map<string, number>()
  ;(openChanges || []).forEach((row) => {
    const pid = String(row.project_id || '')
    changeCountMap.set(pid, (changeCountMap.get(pid) || 0) + 1)
  })
  ;(revisionApprovals || []).forEach((row) => {
    const pid = String(row.project_id || '')
    changeCountMap.set(pid, (changeCountMap.get(pid) || 0) + 1)
  })

  // Map database fields to the component's expected format
  const formattedProjects = (projects || []).map(project => ({
    ...project,
    _id: project.id,
    projectId: project.project_id,
    clientEmail: project.client_email || '',
    dueDate: project.due_date,
    teamSize: project.team_size,
    valueINR: project.value_inr,
    createdAt: project.created_at,
    pendingChangesCount: changeCountMap.get(String(project.project_id)) || 0,
  }))

  return <ProjectsManager initialProjects={formattedProjects as any} qualifiedLeads={leads || []} />
}
