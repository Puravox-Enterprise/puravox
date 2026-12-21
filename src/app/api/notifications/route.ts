import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  let query = supabaseAdmin
    .from('notifications')
    .select('id, recipient_role, recipient_email, type, title, body, href, metadata, is_read, created_at')
    .order('created_at', { ascending: false })
    .limit(30)

  if (session.role === 'admin') {
    query = query.eq('recipient_role', 'admin')
  } else {
    const cleanEmail = session.email.trim().toLowerCase()
    if (!cleanEmail) {
      return NextResponse.json({ notifications: [], unreadCount: 0 }, { status: 200 })
    }
    query = query.eq('recipient_role', 'user').eq('recipient_email', cleanEmail)
  }

  const { data, error } = await query

  if (error) {
    console.error('[GET /api/notifications] Error:', error.message)
    return NextResponse.json({ error: 'Failed to load notifications.' }, { status: 500 })
  }

  const notifications = data || []
  const unreadCount = notifications.filter((n) => !n.is_read).length

  return NextResponse.json({ notifications, unreadCount }, { status: 200 })
}
