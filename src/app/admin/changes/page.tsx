import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import ChangesManager from './ChangesManager'

export const metadata: Metadata = {
  title: 'Changes Requested',
}

export const dynamic = 'force-dynamic'

export default async function AdminChangesPage() {
  await requireAdmin('/admin/changes')

  const [crRes, approvalsRes, projectsRes] = await Promise.all([
    supabaseAdmin
      .from('change_requests')
      .select('*')
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('milestone_approvals')
      .select('*')
      .eq('status', 'Changes Requested')
      .order('updated_at', { ascending: false }),
    supabaseAdmin.from('projects').select('project_id, title, client, client_email'),
  ])

  const projectMap = new Map<
    string,
    { title: string; client: string; client_email: string | null }
  >()
  ;(projectsRes.data || []).forEach((p) => {
    projectMap.set(String(p.project_id), {
      title: String(p.title || ''),
      client: String(p.client || ''),
      client_email: p.client_email ? String(p.client_email) : null,
    })
  })

  const initialRequests = (crRes.data || []).map((row) => {
    const proj = projectMap.get(String(row.project_id))
    return {
      ...row,
      project_title: proj?.title || String(row.project_id),
      client_name: proj?.client || String(row.client_email),
    }
  })

  const initialApprovals = (approvalsRes.data || []).map((row) => {
    const proj = projectMap.get(String(row.project_id))
    return {
      ...row,
      project_title: proj?.title || String(row.project_id),
      client_name: proj?.client || String(row.client_email),
    }
  })

  return (
    <ChangesManager
      initialRequests={initialRequests}
      initialApprovals={initialApprovals}
    />
  )
}
