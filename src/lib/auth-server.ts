import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifySessionCookieValue } from './firebase-admin'
import { supabaseAdmin } from './supabase-admin'

export const SESSION_COOKIE_NAME = 'puravox_session'

export type UserRole = 'admin' | 'user'

export interface ServerSession {
  uid: string
  email: string
  role: UserRole
}

export function isAdminEmail(email: string): boolean {
  const raw = process.env.ADMIN_EMAILS || ''
  if (!raw.trim()) return false
  const allowlist = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return allowlist.includes(email.toLowerCase())
}

export async function getServerSession(): Promise<ServerSession | null> {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!sessionCookie) return null

  const verified = await verifySessionCookieValue(sessionCookie)
  if (!verified) return null

  const { data } = await supabaseAdmin
    .from('users')
    .select('role')
    .eq('firebase_uid', verified.uid)
    .single()

  let role: UserRole = data?.role === 'admin' ? 'admin' : 'user'

  if (isAdminEmail(verified.email) && role !== 'admin') {
    role = 'admin'
    await supabaseAdmin
      .from('users')
      .update({ role: 'admin' })
      .eq('firebase_uid', verified.uid)
  }

  return {
    uid: verified.uid,
    email: verified.email,
    role,
  }
}

export async function requireUser(nextPath = '/user/dashboard'): Promise<ServerSession> {
  const session = await getServerSession()
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`)
  }
  return session
}

export async function requireAdmin(nextPath = '/admin/dashboard'): Promise<ServerSession> {
  const session = await getServerSession()
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`)
  }
  if (session.role !== 'admin') {
    redirect('/user/dashboard')
  }
  return session
}
