import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { notifyClientEvent } from '@/lib/notifications/dispatch'

const ALLOWED_PHASES = new Set([
  'Discovery',
  'Architecture',
  'Development',
  'QA',
  'Deployed',
  'Closed',
])
const ALLOWED_HEALTH = new Set(['On Track', 'At Risk', 'Delayed'])

export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json()) as Record<string, unknown>

    const client = typeof body.client === 'string' ? body.client.trim() : ''
    const clientEmail =
      typeof body.clientEmail === 'string' ? body.clientEmail.trim().toLowerCase() : ''
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const scope = typeof body.scope === 'string' ? body.scope.trim() : 'Web Application Development'
    const phase = typeof body.phase === 'string' && ALLOWED_PHASES.has(body.phase) ? body.phase : 'Discovery'
    const health = typeof body.health === 'string' && ALLOWED_HEALTH.has(body.health) ? body.health : 'On Track'
    const progress = Math.min(100, Math.max(0, Number(body.progress) || 0))
    const dueDate = typeof body.dueDate === 'string' ? body.dueDate.trim() : ''
    const teamSize = Math.max(1, Number(body.teamSize) || 1)
    const valueINR = Math.max(0, Number(body.valueINR) || 0)
    const notes = typeof body.notes === 'string' ? body.notes.trim() : ''
    const convertingLeadId =
      typeof body.convertingLeadId === 'string' ? body.convertingLeadId.trim() : ''

    if (!client || !title) {
      return NextResponse.json({ error: 'Client name and project title are required.' }, { status: 400 })
    }

    // Generate next PRJ-XXX id safely on the server
    const { data: existingProjects } = await supabaseAdmin
      .from('projects')
      .select('project_id')

    const maxNum = (existingProjects || []).reduce((max, row) => {
      const parts = String(row.project_id || '').split('-')
      const num = Number(parts[1]) || 0
      return num > max ? num : max
    }, 20)

    const nextId = `PRJ-${String(maxNum + 1).padStart(3, '0')}`

    const { data, error } = await supabaseAdmin
      .from('projects')
      .insert([
        {
          project_id: nextId,
          client,
          client_email: clientEmail || null,
          title,
          scope,
          phase,
          progress,
          due_date: dueDate,
          team_size: teamSize,
          health,
          value_inr: valueINR,
          notes,
        },
      ])
      .select()
      .single()

    if (error || !data) {
      console.error('[POST /api/admin/projects] Error:', error)
      return NextResponse.json({ error: 'Failed to create project.' }, { status: 500 })
    }

    if (convertingLeadId) {
      await supabaseAdmin.from('leads').update({ status: 'Closed' }).eq('id', convertingLeadId)
    }

    return NextResponse.json({ ok: true, project: data }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/admin/projects] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json()) as Record<string, unknown>
    const projectId = typeof body.projectId === 'string' ? body.projectId.trim() : ''

    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required.' }, { status: 400 })
    }

    const client = typeof body.client === 'string' ? body.client.trim() : ''
    const clientEmail =
      typeof body.clientEmail === 'string' ? body.clientEmail.trim().toLowerCase() : ''
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const scope = typeof body.scope === 'string' ? body.scope.trim() : ''
    const phase = typeof body.phase === 'string' && ALLOWED_PHASES.has(body.phase) ? body.phase : 'Discovery'
    const health = typeof body.health === 'string' && ALLOWED_HEALTH.has(body.health) ? body.health : 'On Track'
    const progress = Math.min(100, Math.max(0, Number(body.progress) || 0))
    const dueDate = typeof body.dueDate === 'string' ? body.dueDate.trim() : ''
    const teamSize = Math.max(1, Number(body.teamSize) || 1)
    const valueINR = Math.max(0, Number(body.valueINR) || 0)
    const notes = typeof body.notes === 'string' ? body.notes.trim() : ''

    if (!client || !title) {
      return NextResponse.json({ error: 'Client name and project title are required.' }, { status: 400 })
    }

    const { data: prevProject } = await supabaseAdmin
      .from('projects')
      .select('phase, progress, health')
      .eq('project_id', projectId)
      .maybeSingle()

    const { data, error } = await supabaseAdmin
      .from('projects')
      .update({
        client,
        client_email: clientEmail || null,
        title,
        scope,
        phase,
        progress,
        due_date: dueDate,
        team_size: teamSize,
        health,
        value_inr: valueINR,
        notes,
      })
      .eq('project_id', projectId)
      .select()
      .single()

    if (error || !data) {
      console.error('[PATCH /api/admin/projects] Error:', error)
      return NextResponse.json({ error: 'Failed to update project.' }, { status: 500 })
    }

    const targetEmail = typeof data.client_email === 'string' ? data.client_email.trim().toLowerCase() : ''
    if (targetEmail) {
      const phaseChanged = prevProject && prevProject.phase !== phase
      const progressChanged = prevProject && prevProject.progress !== progress
      const healthChanged = prevProject && prevProject.health !== health
      const becamePaid =
        phaseChanged &&
        ['Deployed', 'Closed'].includes(phase) &&
        !['Deployed', 'Closed'].includes(String(prevProject.phase || ''))

      if (becamePaid) {
        const invNum = (projectId.split('-')[1] || '000').trim()
        await notifyClientEvent({
          recipientEmail: targetEmail,
          type: 'invoice_paid',
          title: `Invoice INV-${invNum} Marked Paid`,
          body: `${title} (${projectId}) transitioned to ${phase} (${progress}% complete). Your invoice INV-${invNum} is now marked Paid.`,
          href: `/user/dashboard/project/${projectId}`,
          metadata: { projectId, phase, progress, invoiceId: `INV-${invNum}` },
        }).catch((err) => console.error('[PATCH /api/admin/projects] Notification error:', err))
      } else if (phaseChanged || progressChanged || healthChanged) {
        await notifyClientEvent({
          recipientEmail: targetEmail,
          type: 'project_updated',
          title: `Project Update: ${title}`,
          body: `${projectId} is now in ${phase} (${progress}% complete, status: ${health}).`,
          href: `/user/dashboard/project/${projectId}`,
          metadata: { projectId, phase, progress, health },
        }).catch((err) => console.error('[PATCH /api/admin/projects] Notification error:', err))
      }
    }

    return NextResponse.json({ ok: true, project: data }, { status: 200 })
  } catch (err) {
    console.error('[PATCH /api/admin/projects] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json().catch(() => ({}))) as { projectId?: string }
    const projectId =
      body.projectId?.trim() || request.nextUrl.searchParams.get('projectId')?.trim()

    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('projects')
      .delete()
      .eq('project_id', projectId)

    if (error) {
      console.error('[DELETE /api/admin/projects] Error:', error)
      return NextResponse.json({ error: 'Failed to delete project.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[DELETE /api/admin/projects] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
