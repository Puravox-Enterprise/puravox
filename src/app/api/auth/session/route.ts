import { NextResponse, type NextRequest } from 'next/server'
import { createSessionCookieValue, verifyFirebaseIdToken } from '@/lib/firebase-admin'
import { getServerSession, isAdminEmail, SESSION_COOKIE_NAME, type UserRole } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendClientWelcomeEmail } from '@/lib/notifications/email'

const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000 // 5 days

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
  return NextResponse.json(
    {
      authenticated: true,
      uid: session.uid,
      email: session.email,
      role: session.role,
    },
    { status: 200 }
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { idToken?: string }
    const idToken = body.idToken?.trim()

    if (!idToken) {
      return NextResponse.json({ error: 'Missing Firebase ID token.' }, { status: 400 })
    }

    const verified = await verifyFirebaseIdToken(idToken)
    const allowlistedAdmin = isAdminEmail(verified.email)

    // Ensure user exists in Supabase `users` and determine role server-side
    const { data: existingUser, error: selectErr } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('firebase_uid', verified.uid)
      .maybeSingle()

    if (selectErr) {
      console.error(
        `[POST /api/auth/session] Supabase select error (${selectErr.code || 'unknown'}): ${selectErr.message}`
      )
      return NextResponse.json(
        { error: 'Account verification failed.' },
        { status: 500 }
      )
    }

    let role: UserRole = allowlistedAdmin ? 'admin' : 'user'

    if (!existingUser) {
      const { error: insertErr } = await supabaseAdmin
        .from('users')
        .insert([{ firebase_uid: verified.uid, email: verified.email, role }])

      if (insertErr) {
        console.error(
          `[POST /api/auth/session] Supabase insert error (${insertErr.code || 'unknown'}): ${insertErr.message}`
        )
        return NextResponse.json({ error: 'Failed to provision user record.' }, { status: 500 })
      }

      if (role === 'user' && verified.email) {
        await sendClientWelcomeEmail({ to: verified.email }).catch((err) => {
          console.error('[POST /api/auth/session] Welcome email failed:', err)
        })
      }
    } else if (allowlistedAdmin && existingUser.role !== 'admin') {
      const { error: updateErr } = await supabaseAdmin
        .from('users')
        .update({ role: 'admin' })
        .eq('firebase_uid', verified.uid)

      if (updateErr) {
        console.error(
          `[POST /api/auth/session] Supabase update error (${updateErr.code || 'unknown'}): ${updateErr.message}`
        )
      }
      role = 'admin'
    } else {
      role = existingUser.role === 'admin' ? 'admin' : 'user'
    }

    const sessionCookie = await createSessionCookieValue(idToken, SESSION_DURATION_MS)
    const response = NextResponse.json({ ok: true, role }, { status: 200 })

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: sessionCookie,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: Math.floor(SESSION_DURATION_MS / 1000),
    })

    return response
  } catch (err) {
    console.error('[POST /api/auth/session] Error:', err)
    return NextResponse.json({ error: 'Invalid or expired authentication token.' }, { status: 401 })
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true }, { status: 200 })
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return response
}
