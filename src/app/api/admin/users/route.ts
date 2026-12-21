import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function DELETE(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json().catch(() => ({}))) as { firebaseUid?: string }
    const firebaseUid =
      body.firebaseUid?.trim() || request.nextUrl.searchParams.get('firebaseUid')?.trim()

    if (!firebaseUid) {
      return NextResponse.json({ error: 'firebaseUid is required.' }, { status: 400 })
    }

    if (firebaseUid === session.uid) {
      return NextResponse.json({ error: 'Cannot delete your own active admin account.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('firebase_uid', firebaseUid)

    if (error) {
      console.error('[DELETE /api/admin/users] Error:', error)
      return NextResponse.json({ error: 'Failed to delete user record.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[DELETE /api/admin/users] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
