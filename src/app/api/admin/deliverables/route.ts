import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { notifyClientEvent } from '@/lib/notifications/dispatch'

const ALLOWED_TYPES = new Set(['link', 'file', 'figma', 'staging'])
const ALLOWED_STATUSES = new Set(['Pending', 'Ready', 'Approved'])

export async function GET(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  const projectId = request.nextUrl.searchParams.get('projectId')?.trim()
  if (!projectId) {
    return NextResponse.json({ error: 'projectId query param is required.' }, { status: 400 })
  }

  const { data: deliverables, error } = await supabaseAdmin
    .from('project_deliverables')
    .select('*, media_assets(*)')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[GET /api/admin/deliverables] Error:', error)
    return NextResponse.json({ deliverables: [] }, { status: 200 })
  }

  return NextResponse.json({ deliverables: deliverables || [] }, { status: 200 })
}

export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json()) as Record<string, unknown>
    const projectId = typeof body.projectId === 'string' ? body.projectId.trim() : ''
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const deliverableType =
      typeof body.deliverableType === 'string' && ALLOWED_TYPES.has(body.deliverableType)
        ? body.deliverableType
        : 'link'
    const externalUrl = typeof body.externalUrl === 'string' ? body.externalUrl.trim() : null
    const mediaAssetId = typeof body.mediaAssetId === 'string' ? body.mediaAssetId.trim() : null
    const status =
      typeof body.status === 'string' && ALLOWED_STATUSES.has(body.status) ? body.status : 'Ready'

    if (!projectId || !title) {
      return NextResponse.json({ error: 'projectId and title are required.' }, { status: 400 })
    }

    if (!externalUrl && !mediaAssetId) {
      return NextResponse.json(
        { error: 'Either externalUrl or mediaAssetId must be provided.' },
        { status: 400 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from('project_deliverables')
      .insert([
        {
          project_id: projectId,
          title,
          deliverable_type: deliverableType,
          external_url: externalUrl || null,
          media_asset_id: mediaAssetId || null,
          status,
          created_by: session.uid,
        },
      ])
      .select('*, media_assets(*)')
      .single()

    if (error || !data) {
      console.error('[POST /api/admin/deliverables] Error:', error)
      return NextResponse.json({ error: 'Failed to attach deliverable.' }, { status: 500 })
    }

    const { data: projectRow } = await supabaseAdmin
      .from('projects')
      .select('client_email, title')
      .eq('project_id', projectId)
      .maybeSingle()

    const clientEmail =
      typeof projectRow?.client_email === 'string' ? projectRow.client_email.trim().toLowerCase() : ''

    if (clientEmail) {
      const projectTitle = projectRow?.title || projectId
      await notifyClientEvent({
        recipientEmail: clientEmail,
        type: 'deliverable_added',
        title: `New Deliverable: ${title}`,
        body: `A new ${deliverableType} deliverable "${title}" was added to ${projectTitle} (${projectId}).`,
        href: `/user/dashboard/project/${projectId}`,
        metadata: { projectId, deliverableId: data.id, deliverableType },
      }).catch((err) => console.error('[POST /api/admin/deliverables] Notification error:', err))
    }

    return NextResponse.json({ ok: true, deliverable: data }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/admin/deliverables] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json().catch(() => ({}))) as { id?: string }
    const id = body.id?.trim() || request.nextUrl.searchParams.get('id')?.trim()

    if (!id) {
      return NextResponse.json({ error: 'Deliverable id is required.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin.from('project_deliverables').delete().eq('id', id)

    if (error) {
      console.error('[DELETE /api/admin/deliverables] Error:', error)
      return NextResponse.json({ error: 'Failed to remove deliverable.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[DELETE /api/admin/deliverables] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
