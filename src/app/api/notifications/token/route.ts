import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      token?: string
      userAgent?: string
    }

    const token = typeof body.token === 'string' ? body.token.trim() : ''
    const userAgent =
      typeof body.userAgent === 'string' ? body.userAgent.trim().slice(0, 240) : null

    if (!token || token.length > 512) {
      return NextResponse.json({ error: 'Valid FCM token is required.' }, { status: 400 })
    }

    const cleanEmail = session.email.trim().toLowerCase()

    const { error } = await supabaseAdmin.from('fcm_tokens').upsert(
      [
        {
          firebase_uid: session.uid,
          email: cleanEmail,
          role: session.role,
          token,
          user_agent: userAgent,
          updated_at: new Date().toISOString(),
        },
      ],
      { onConflict: 'token' }
    )

    if (error) {
      console.error('[POST /api/notifications/token] Error:', error.message)
      return NextResponse.json({ error: 'Failed to register push token.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[POST /api/notifications/token] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const body = (await request.json().catch(() => ({}))) as { token?: string }
    const token = typeof body.token === 'string' ? body.token.trim() : ''

    if (!token) {
      return NextResponse.json({ error: 'FCM token is required.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('fcm_tokens')
      .delete()
      .eq('token', token)
      .eq('firebase_uid', session.uid)

    if (error) {
      console.error('[DELETE /api/notifications/token] Error:', error.message)
      return NextResponse.json({ error: 'Failed to remove push token.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[DELETE /api/notifications/token] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
