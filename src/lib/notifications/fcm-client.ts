'use client'

import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
} from 'firebase/messaging'
import { app } from '@/lib/firebase'

const PUSH_TIMEOUT_MS = 8000

async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  timeoutMessage: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(timeoutMessage)), ms)
      }),
    ])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export async function registerAndSubscribePush(): Promise<{
  ok: boolean
  reason?: string
}> {
  try {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      !('serviceWorker' in navigator)
    ) {
      return { ok: false, reason: 'Browser does not support push notifications.' }
    }

    const supported = await isSupported().catch(() => false)
    if (!supported) {
      return { ok: false, reason: 'Push messaging is not supported in this browser.' }
    }

    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY?.trim()
    if (!vapidKey) {
      return { ok: false, reason: 'Push VAPID key is not configured.' }
    }

    const permission = await Notification.requestPermission()
    if (permission !== 'granted') {
      return { ok: false, reason: 'Notification permission was denied.' }
    }

    const registration = await withTimeout(
      navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/' }),
      PUSH_TIMEOUT_MS,
      'Service worker registration timed out. Please try again.'
    )

    await withTimeout(
      navigator.serviceWorker.ready,
      PUSH_TIMEOUT_MS,
      'Service worker did not become ready in time.'
    )

    const messaging = getMessaging(app)
    const token = await withTimeout(
      getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: registration,
      }),
      PUSH_TIMEOUT_MS,
      'Browser push service timed out. Check browser notification settings.'
    )

    if (!token) {
      return { ok: false, reason: 'Failed to obtain device push token.' }
    }

    const res = await withTimeout(
      fetch('/api/notifications/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          userAgent: navigator.userAgent.slice(0, 240),
        }),
      }),
      PUSH_TIMEOUT_MS,
      'Saving push subscription timed out.'
    )

    if (!res.ok) {
      return { ok: false, reason: 'Failed to save push subscription.' }
    }

    return { ok: true }
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Could not enable push alerts.'
    return { ok: false, reason: message }
  }
}

export async function listenForegroundMessages(
  onReceive: (payload: MessagePayload) => void
): Promise<() => void> {
  if (typeof window === 'undefined') return () => {}
  const supported = await isSupported().catch(() => false)
  if (!supported) return () => {}

  const messaging = getMessaging(app)
  return onMessage(messaging, onReceive)
}
