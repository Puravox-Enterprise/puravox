import { getMessaging } from 'firebase-admin/messaging'
import { getFirebaseAdminApp } from '@/lib/firebase-admin'
import { supabaseAdmin } from '@/lib/supabase-admin'

if (typeof window !== 'undefined') {
  throw new Error('fcm-admin.ts must only be imported on the server.')
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puravox.tech'
const ICON_URL = 'https://www.puravox.tech/icon-192x192.png'

export interface PushPayload {
  tokens: string[]
  title: string
  body: string
  href?: string
  type?: string
  tag?: string
}

const INVALID_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
])

export async function sendFcmPush({
  tokens,
  title,
  body,
  href,
  type = 'puravox-alert',
  tag,
}: PushPayload): Promise<void> {
  const cleanTokens = Array.from(new Set(tokens.map((t) => t.trim()).filter(Boolean)))
  if (cleanTokens.length === 0) return

  const app = getFirebaseAdminApp()
  if (!app) {
    console.warn('[fcm-admin] Firebase Admin credentials missing; skipping Web Push.')
    return
  }

  const targetHref = href || '/'
  const link = targetHref.startsWith('http')
    ? targetHref
    : `${SITE_URL}${targetHref.startsWith('/') ? targetHref : `/${targetHref}`}`

  const resolvedTag = tag || type || 'puravox-alert'

  const messaging = getMessaging(app)
  const response = await messaging.sendEachForMulticast({
    tokens: cleanTokens,
    notification: {
      title,
      body,
    },
    data: {
      title,
      body,
      href: targetHref,
      type,
      tag: resolvedTag,
    },
    webpush: {
      headers: {
        Urgency: 'high',
        TTL: '86400',
      },
      notification: {
        title,
        body,
        icon: ICON_URL,
        badge: ICON_URL,
        tag: resolvedTag,
        renotify: true,
        requireInteraction: true,
        vibrate: [200, 100, 200],
      },
      fcmOptions: {
        link,
      },
    },
  })

  const staleTokens: string[] = []
  response.responses.forEach((res, idx) => {
    if (!res.success && res.error && INVALID_TOKEN_CODES.has(res.error.code)) {
      const token = cleanTokens.at(idx)
      if (token) staleTokens.push(token)
    }
  })

  if (staleTokens.length > 0) {
    await supabaseAdmin.from('fcm_tokens').delete().in('token', staleTokens)
  }
}
