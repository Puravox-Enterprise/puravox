import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { notifyAdminEvent } from '@/lib/notifications/dispatch'

const ALLOWED_PHASES = new Set([
  'Discovery',
  'Architecture',
  'Development',
  'QA',
  'Deployed',
  'Closed',
])

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const { id: projectId } = await context.params

  const { data: project, error: projErr } = await supabaseAdmin
    .from('projects')
    .select('*')
    .eq('project_id', projectId)
    .single()

  if (projErr || !project) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 })
  }

  const projectEmail = String(project.client_email || '').toLowerCase()
  if (session.role !== 'admin' && projectEmail !== session.email.toLowerCase()) {
    return NextResponse.json(
      { error: 'You do not have permission to view this project.' },
      { status: 403 }
    )
  }

  // Fetch deliverables, milestone approvals, change requests, and direct project media_assets
  const [deliverablesRes, approvalsRes, changeReqRes, mediaRes] = await Promise.all([
    supabaseAdmin
      .from('project_deliverables')
      .select('*, media_assets(*)')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('milestone_approvals')
      .select('*')
      .eq('project_id', projectId)
      .order('updated_at', { ascending: false }),
    supabaseAdmin
      .from('change_requests')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('media_assets')
      .select('*')
      .eq('entity_type', 'project')
      .eq('entity_id', projectId)
      .order('created_at', { ascending: false }),
  ])

  const rawDeliverables = deliverablesRes.data || []
  const deliverables = await Promise.all(
    rawDeliverables.map(async (item) => {
      const asset = item.media_assets as
        | { bucket?: string; bucket_path?: string; public_url?: string | null; alt_text?: string }
        | null
      let signedUrl: string | null = asset?.public_url || null

      if (asset?.bucket === 'project-deliverables' && asset.bucket_path) {
        const { data: signed } = await supabaseAdmin.storage
          .from('project-deliverables')
          .createSignedUrl(asset.bucket_path, 3600)
        if (signed?.signedUrl) signedUrl = signed.signedUrl
      }

      return {
        ...item,
        signedUrl,
      }
    })
  )

  const projectMedia = await Promise.all(
    (mediaRes.data || []).map(async (asset) => {
      let signedUrl: string | null = asset.public_url || null
      if (asset.bucket === 'project-deliverables' && asset.bucket_path) {
        const { data: signed } = await supabaseAdmin.storage
          .from('project-deliverables')
          .createSignedUrl(asset.bucket_path, 3600)
        if (signed?.signedUrl) signedUrl = signed.signedUrl
      }
      return { ...asset, signedUrl }
    })
  )

  return NextResponse.json(
    {
      project,
      deliverables,
      projectMedia,
      milestoneApprovals: approvalsRes.data || [],
      changeRequests: changeReqRes.data || [],
    },
    { status: 200 }
  )
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const { id: projectId } = await context.params

  const { data: project, error: projErr } = await supabaseAdmin
    .from('projects')
    .select('project_id, client_email, phase')
    .eq('project_id', projectId)
    .single()

  if (projErr || !project) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 })
  }

  const projectEmail = String(project.client_email || '').toLowerCase()
  if (session.role !== 'admin' && projectEmail !== session.email.toLowerCase()) {
    return NextResponse.json(
      { error: 'You do not have permission to update this project.' },
      { status: 403 }
    )
  }

  try {
    const body = (await request.json()) as Record<string, unknown>
    const actionType = body.type

    if (actionType === 'milestone_approval') {
      const phase =
        typeof body.phase === 'string' && ALLOWED_PHASES.has(body.phase)
          ? body.phase
          : String(project.phase)
      const status =
        body.status === 'Changes Requested' ? 'Changes Requested' : 'Approved'
      const comment =
        typeof body.comment === 'string' ? body.comment.trim().slice(0, 1000) : ''

      const { data, error } = await supabaseAdmin
        .from('milestone_approvals')
        .upsert(
          {
            project_id: projectId,
            phase,
            status,
            client_email: session.email,
            comment: comment || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'project_id,phase' }
        )
        .select()
        .single()

      if (error || !data) {
        console.error('[POST /api/user/projects/[id]] Approval error:', error)
        return NextResponse.json({ error: 'Failed to record milestone approval.' }, { status: 500 })
      }

      await notifyAdminEvent({
        type: 'phase_signoff_changed',
        title: `${status}: ${projectId} (${phase})`,
        body: `${session.email} marked ${phase} as "${status}" on ${projectId}.${comment ? ` Note: ${comment}` : ''}`,
        href: status === 'Changes Requested' ? '/admin/changes' : '/admin/projects',
        metadata: { projectId, phase, status, clientEmail: session.email },
      }).catch((err) => console.error('[POST /api/user/projects/[id]] Admin notify failed:', err))

      return NextResponse.json({ ok: true, approval: data }, { status: 200 })
    }

    if (actionType === 'change_request') {
      const title = typeof body.title === 'string' ? body.title.trim().slice(0, 160) : ''
      const description =
        typeof body.description === 'string' ? body.description.trim().slice(0, 3000) : ''
      const priority = body.priority === 'Urgent' ? 'Urgent' : 'Normal'

      if (!title || !description) {
        return NextResponse.json(
          { error: 'Title and description are required for a change request.' },
          { status: 400 }
        )
      }

      const { data, error } = await supabaseAdmin
        .from('change_requests')
        .insert([
          {
            project_id: projectId,
            client_email: session.email,
            title,
            description,
            priority,
            status: 'Pending',
          },
        ])
        .select()
        .single()

      if (error || !data) {
        console.error('[POST /api/user/projects/[id]] Change request error:', error)
        return NextResponse.json({ error: 'Failed to submit change request.' }, { status: 500 })
      }

      await notifyAdminEvent({
        type: 'change_request_created',
        title: `Change Request (${priority}): ${title}`,
        body: `${session.email} submitted a ${priority.toLowerCase()} request on ${projectId}: ${description.slice(0, 180)}`,
        href: '/admin/changes',
        metadata: { projectId, changeRequestId: data.id, priority, clientEmail: session.email },
      }).catch((err) => console.error('[POST /api/user/projects/[id]] Admin notify failed:', err))

      return NextResponse.json({ ok: true, changeRequest: data }, { status: 201 })
    }

    return NextResponse.json({ error: 'Unsupported action type.' }, { status: 400 })
  } catch (err) {
    console.error('[POST /api/user/projects/[id]] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
