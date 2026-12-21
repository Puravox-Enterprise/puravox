import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'

const ALLOWED_STATUSES = new Set(['New', 'Contacted', 'Qualified', 'Closed', 'Cancelled'])

export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json()) as Record<string, unknown>
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const company = typeof body.company === 'string' ? body.company.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const scope = typeof body.scope === 'string' ? body.scope.trim() : 'Web Application Development'
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    const budget = typeof body.budget === 'string' ? body.budget.trim() : ''

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Name, email, and message are required.' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from('leads')
      .insert([{ name, company, email, scope, budget, message, status: 'New' }])
      .select()
      .single()

    if (error || !data) {
      console.error('[POST /api/admin/leads] Error:', error)
      return NextResponse.json({ error: 'Failed to create lead.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true, lead: data }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/admin/leads] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json()) as { id?: string; status?: string }
    const id = body.id?.trim()
    const status = body.status?.trim()

    if (!id || !status || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Valid lead id and status are required.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('leads')
      .update({ status })
      .eq('id', id)

    if (error) {
      console.error('[PATCH /api/admin/leads] Error:', error)
      return NextResponse.json({ error: 'Failed to update lead status.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[PATCH /api/admin/leads] Unexpected error:', err)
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
      return NextResponse.json({ error: 'Lead id is required.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin.from('leads').delete().eq('id', id)

    if (error) {
      console.error('[DELETE /api/admin/leads] Error:', error)
      return NextResponse.json({ error: 'Failed to delete lead.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[DELETE /api/admin/leads] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
