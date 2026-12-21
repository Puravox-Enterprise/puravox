import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { notifyAdminEvent } from '@/lib/notifications/dispatch'

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const cleanEmail = session.email.trim().toLowerCase()

  const { data: projects, error: projErr } = await supabaseAdmin
    .from('projects')
    .select('project_id, title, phase')
    .ilike('client_email', cleanEmail)
    .order('created_at', { ascending: false })

  if (projErr) {
    console.error('[GET /api/user/support] Projects error:', projErr.message)
    return NextResponse.json({ error: 'Failed to load projects.' }, { status: 500 })
  }

  const userProjects = projects || []
  const projectIds = userProjects.map((p) => String(p.project_id))
  const projectTitleMap = new Map(userProjects.map((p) => [String(p.project_id), String(p.title)]))

  if (projectIds.length === 0) {
    return NextResponse.json({ projects: [], changeRequests: [] }, { status: 200 })
  }

  const { data: requests, error: reqErr } = await supabaseAdmin
    .from('change_requests')
    .select('*')
    .in('project_id', projectIds)
    .order('created_at', { ascending: false })

  if (reqErr) {
    console.error('[GET /api/user/support] Change requests error:', reqErr.message)
    return NextResponse.json({ error: 'Failed to load change requests.' }, { status: 500 })
  }

  const changeRequests = (requests || []).map((r) => ({
    ...r,
    project_title: projectTitleMap.get(String(r.project_id)) || String(r.project_id),
  }))

  return NextResponse.json({ projects: userProjects, changeRequests }, { status: 200 })
}

export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const body = (await request.json()) as {
      projectId?: string
      title?: string
      description?: string
      priority?: string
    }

    const projectId = typeof body.projectId === 'string' ? body.projectId.trim() : ''
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 160) : ''
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 3000) : ''
    const priority = body.priority === 'Urgent' ? 'Urgent' : 'Normal'

    if (!projectId || !title || !description) {
      return NextResponse.json(
        { error: 'Project, title, and description are required.' },
        { status: 400 }
      )
    }

    const { data: project } = await supabaseAdmin
      .from('projects')
      .select('project_id, title, client_email')
      .eq('project_id', projectId)
      .maybeSingle()

    if (!project) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 })
    }

    if (
      session.role !== 'admin' &&
      String(project.client_email || '').trim().toLowerCase() !== session.email.trim().toLowerCase()
    ) {
      return NextResponse.json(
        { error: 'You do not have permission to submit requests for this project.' },
        { status: 403 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from('change_requests')
      .insert([
        {
          project_id: projectId,
          client_email: session.email.trim().toLowerCase(),
          title,
          description,
          priority,
          status: 'Pending',
        },
      ])
      .select()
      .single()

    if (error || !data) {
      console.error('[POST /api/user/support] Insert error:', error?.message)
      return NextResponse.json({ error: 'Failed to submit change request.' }, { status: 500 })
    }

    await notifyAdminEvent({
      type: 'change_request_created',
      title: `Change Request (${priority}): ${title}`,
      body: `${session.email} submitted a ${priority.toLowerCase()} request on ${projectId}: ${description.slice(0, 180)}`,
      href: '/admin/changes',
      metadata: { projectId, changeRequestId: data.id, priority, clientEmail: session.email },
    }).catch((err) => console.error('[POST /api/user/support] Admin notify failed:', err))

    return NextResponse.json(
      {
        ok: true,
        changeRequest: {
          ...data,
          project_title: project.title || projectId,
        },
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('[POST /api/user/support] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
