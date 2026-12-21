import crypto from 'crypto'
import { initializeApp, getApps, cert, type App } from 'firebase-admin/app'
import { getAuth, type Auth } from 'firebase-admin/auth'

if (typeof window !== 'undefined') {
  throw new Error('firebase-admin.ts must only be imported on the server.')
}

export interface VerifiedTokenPayload {
  uid: string
  email: string
}

const projectId =
  process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n')

let adminApp: App | null = null
let adminAuth: Auth | null = null

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(projectId && clientEmail && privateKey)
}

export function getFirebaseAdminApp(): App | null {
  if (!isFirebaseAdminConfigured()) {
    return null
  }
  if (!adminApp) {
    const existing = getApps()
    adminApp =
      existing.length > 0
        ? existing[0]
        : initializeApp({
            credential: cert({
              projectId: projectId!,
              clientEmail: clientEmail!,
              privateKey: privateKey!,
            }),
          })
  }
  return adminApp
}

function getFirebaseAdminAuth(): Auth | null {
  const app = getFirebaseAdminApp()
  if (!app) return null
  if (!adminAuth) {
    adminAuth = getAuth(app)
  }
  return adminAuth
}

function getFallbackSecret(): string {
  const secret = process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (secret) return secret

  if (process.env.NODE_ENV === 'production') {
    console.error(
      '[firebase-admin] Neither SESSION_SECRET nor SUPABASE_SERVICE_ROLE_KEY is set in production.'
    )
    throw new Error('Server session signing secret is not configured.')
  }

  return 'puravox-dev-fallback-secret'
}

function signFallbackToken(payload: VerifiedTokenPayload, expiresInMs: number): string {
  const data = {
    uid: payload.uid,
    email: payload.email,
    exp: Date.now() + expiresInMs,
  }
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url')
  const sig = crypto
    .createHmac('sha256', getFallbackSecret())
    .update(encoded)
    .digest('base64url')
  return `dev.${encoded}.${sig}`
}

function verifyFallbackToken(token: string): VerifiedTokenPayload | null {
  if (!token.startsWith('dev.')) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [, encoded, sig] = parts

  const expectedSig = crypto
    .createHmac('sha256', getFallbackSecret())
    .update(encoded)
    .digest('base64url')

  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      uid?: string
      email?: string
      exp?: number
    }
    if (!parsed.uid || !parsed.exp || Date.now() > parsed.exp) {
      return null
    }
    return { uid: parsed.uid, email: (parsed.email || '').toLowerCase() }
  } catch {
    return null
  }
}

/**
 * Verifies a Firebase client ID token using firebase-admin if configured,
 * or Firebase's official Identity Toolkit REST API as a dev fallback.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedTokenPayload> {
  const auth = getFirebaseAdminAuth()
  if (auth) {
    const decoded = await auth.verifyIdToken(idToken, true)
    return {
      uid: decoded.uid,
      email: (decoded.email || '').toLowerCase(),
    }
  }

  const apiKey = process.env.FIREBASE_WEB_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  if (!apiKey) {
    throw new Error(
      'Firebase Admin credentials and FIREBASE_WEB_API_KEY / NEXT_PUBLIC_FIREBASE_API_KEY are missing.'
    )
  }

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      cache: 'no-store',
    }
  )

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    console.error(`[verifyFirebaseIdToken] Identity Toolkit lookup failed (${res.status}):`, errText)
    throw new Error('Invalid Firebase ID token.')
  }

  const json = (await res.json()) as {
    users?: Array<{ localId?: string; email?: string }>
  }
  const user = json.users?.[0]
  if (!user?.localId) {
    throw new Error('Firebase user not found for token.')
  }

  return {
    uid: user.localId,
    email: (user.email || '').toLowerCase(),
  }
}

export async function createSessionCookieValue(
  idToken: string,
  expiresInMs: number
): Promise<string> {
  const auth = getFirebaseAdminAuth()
  if (auth) {
    return auth.createSessionCookie(idToken, { expiresIn: expiresInMs })
  }

  const verified = await verifyFirebaseIdToken(idToken)
  return signFallbackToken(verified, expiresInMs)
}

export async function verifySessionCookieValue(
  cookieValue: string
): Promise<VerifiedTokenPayload | null> {
  if (!cookieValue) return null

  const auth = getFirebaseAdminAuth()
  if (auth && !cookieValue.startsWith('dev.')) {
    try {
      const decoded = await auth.verifySessionCookie(cookieValue, true)
      return {
        uid: decoded.uid,
        email: (decoded.email || '').toLowerCase(),
      }
    } catch {
      return null
    }
  }

  return verifyFallbackToken(cookieValue)
}
