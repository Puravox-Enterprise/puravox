import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function PATCH(request: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      id?: string
      all?: boolean
    }

    const id = typeof body.id === 'string' ? body.id.trim() : ''
    const markAll = Boolean(body.all)

    if (!id && !markAll) {
      return NextResponse.json(
        { error: 'Either id or all: true is required.' },
        { status: 400 }
      )
    }

    let query = supabaseAdmin.from('notifications').update({ is_read: true })

    if (session.role === 'admin') {
      query = query.eq('recipient_role', 'admin')
    } else {
      const cleanEmail = session.email.trim().toLowerCase()
      if (!cleanEmail) {
        return NextResponse.json({ ok: true }, { status: 200 })
      }
      query = query.eq('recipient_role', 'user').eq('recipient_email', cleanEmail)
    }

    if (markAll) {
      query = query.eq('is_read', false)
    } else {
      query = query.eq('id', id)
    }

    const { error } = await query

    if (error) {
      console.error('[PATCH /api/notifications/read] Error:', error.message)
      return NextResponse.json({ error: 'Failed to update notification status.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[PATCH /api/notifications/read] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
