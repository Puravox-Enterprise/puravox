import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { notifyClientEvent } from '@/lib/notifications/dispatch'

const ALLOWED_CR_STATUSES = new Set(['Pending', 'In Review', 'Resolved', 'Open', 'In Progress'])
const ALLOWED_APPROVAL_STATUSES = new Set(['Pending', 'Approved', 'Changes Requested'])

export async function GET(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  const statusFilter = request.nextUrl.searchParams.get('status')?.trim()
  const priorityFilter = request.nextUrl.searchParams.get('priority')?.trim()

  let crQuery = supabaseAdmin
    .from('change_requests')
    .select('*')
    .order('created_at', { ascending: false })

  if (statusFilter && statusFilter !== 'All') {
    crQuery = crQuery.eq('status', statusFilter)
  }
  if (priorityFilter && priorityFilter !== 'All') {
    crQuery = crQuery.eq('priority', priorityFilter)
  }

  const [crRes, approvalsRes, projectsRes] = await Promise.all([
    crQuery,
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

  const changeRequests = (crRes.data || []).map((row) => {
    const proj = projectMap.get(String(row.project_id))
    return {
      ...row,
      project_title: proj?.title || row.project_id,
      client_name: proj?.client || row.client_email,
    }
  })

  const revisionApprovals = (approvalsRes.data || []).map((row) => {
    const proj = projectMap.get(String(row.project_id))
    return {
      ...row,
      project_title: proj?.title || row.project_id,
      client_name: proj?.client || row.client_email,
    }
  })

  return NextResponse.json({ changeRequests, revisionApprovals }, { status: 200 })
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json()) as {
      kind?: 'change_request' | 'milestone_approval'
      id?: string
      status?: string
      adminResponse?: string
    }

    const kind = body.kind === 'milestone_approval' ? 'milestone_approval' : 'change_request'
    const id = typeof body.id === 'string' ? body.id.trim() : ''
    const status = typeof body.status === 'string' ? body.status.trim() : ''
    const adminResponse =
      typeof body.adminResponse === 'string' ? body.adminResponse.trim().slice(0, 2000) : ''

    if (!id) {
      return NextResponse.json({ error: 'Record id is required.' }, { status: 400 })
    }

    if (kind === 'change_request') {
      if (!ALLOWED_CR_STATUSES.has(status)) {
        return NextResponse.json({ error: 'Invalid change request status.' }, { status: 400 })
      }

      const { data, error } = await supabaseAdmin
        .from('change_requests')
        .update({
          status,
          admin_response: adminResponse || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single()

      if (error || !data) {
        console.error('[PATCH /api/admin/changes] Change request update error:', error)
        return NextResponse.json({ error: 'Failed to update change request.' }, { status: 500 })
      }

      const targetEmail = String(data.client_email || '').trim().toLowerCase()
      if (targetEmail) {
        await notifyClientEvent({
          recipientEmail: targetEmail,
          type: 'change_request_updated',
          title: `Change Request ${status}: ${data.title}`,
          body: `Your request "${data.title}" on ${data.project_id} is now ${status}.${adminResponse ? ` Response: ${adminResponse}` : ''}`,
          href: `/user/dashboard/project/${data.project_id}`,
          metadata: { projectId: data.project_id, changeRequestId: data.id, status },
        }).catch((err) => console.error('[PATCH /api/admin/changes] Client notify failed:', err))
      }

      return NextResponse.json({ ok: true, item: data }, { status: 200 })
    }

    if (!ALLOWED_APPROVAL_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Invalid approval status.' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from('milestone_approvals')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error || !data) {
      console.error('[PATCH /api/admin/changes] Approval update error:', error)
      return NextResponse.json({ error: 'Failed to update phase review.' }, { status: 500 })
    }

    const targetEmail = String(data.client_email || '').trim().toLowerCase()
    if (targetEmail) {
      await notifyClientEvent({
        recipientEmail: targetEmail,
        type: 'change_request_updated',
        title: `Phase Review Updated: ${data.phase}`,
        body: `Your ${data.phase} phase sign-off on ${data.project_id} was updated to ${status}.`,
        href: `/user/dashboard/project/${data.project_id}`,
        metadata: { projectId: data.project_id, approvalId: data.id, status },
      }).catch((err) => console.error('[PATCH /api/admin/changes] Client notify failed:', err))
    }

    return NextResponse.json({ ok: true, item: data }, { status: 200 })
  } catch (err) {
    console.error('[PATCH /api/admin/changes] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
