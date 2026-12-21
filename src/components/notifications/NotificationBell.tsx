'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { listenForegroundMessages, registerAndSubscribePush } from '@/lib/notifications/fcm-client'

interface NotificationItem {
  id: string
  type: string
  title: string
  body: string
  href: string | null
  is_read: boolean
  created_at: string
}

interface ToastAlert {
  title: string
  body: string
  href?: string
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export default function NotificationBell() {
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [pushStatus, setPushStatus] = useState<
    'idle' | 'enabling' | 'enabled' | 'denied' | 'error'
  >('idle')
  const [pushMsg, setPushMsg] = useState('')
  const [toast, setToast] = useState<ToastAlert | null>(null)

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications', { cache: 'no-store' })
      if (!res.ok) return
      const data = (await res.json()) as {
        notifications?: NotificationItem[]
        unreadCount?: number
      }
      setItems(data.notifications || [])
      setUnreadCount(data.unreadCount || 0)
    } catch {
      // Ignore transient network errors during background polling
    }
  }, [])

  useEffect(() => {
    void fetchNotifications()

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchNotifications()
      }
    }, 30000)

    const onFocus = () => {
      void fetchNotifications()
    }
    window.addEventListener('focus', onFocus)

    let unsubPush: (() => void) | undefined
    let toastTimer: ReturnType<typeof setTimeout> | undefined

    void listenForegroundMessages((payload) => {
      void fetchNotifications()

      const title =
        payload.notification?.title || payload.data?.title || 'Puravox Enterprise'
      const body =
        payload.notification?.body || payload.data?.body || 'You have a new update.'
      const href = payload.data?.href || '/'

      setToast({ title, body, href })
      if (toastTimer) clearTimeout(toastTimer)
      toastTimer = setTimeout(() => setToast(null), 6000)

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted' &&
        document.visibilityState !== 'visible'
      ) {
        new Notification(title, {
          body,
          icon: '/icon-192x192.png',
        })
      }
    }).then((unsub) => {
      unsubPush = unsub
    })

    return () => {
      clearInterval(interval)
      if (toastTimer) clearTimeout(toastTimer)
      window.removeEventListener('focus', onFocus)
      if (unsubPush) unsubPush()
    }
  }, [fetchNotifications])

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        setPushStatus('enabled')
      } else if (Notification.permission === 'denied') {
        setPushStatus('denied')
      }
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleMarkRead = async (item: NotificationItem) => {
    if (!item.is_read) {
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
      await fetch('/api/notifications/read', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id }),
      }).catch(() => {})
    }
    setOpen(false)
    if (item.href) {
      router.push(item.href)
    }
  }

  const handleMarkAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })))
    setUnreadCount(0)
    await fetch('/api/notifications/read', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ all: true }),
    }).catch(() => {})
  }

  const handleEnablePush = async () => {
    setPushStatus('enabling')
    setPushMsg('')
    const res = await registerAndSubscribePush()
    if (res.ok) {
      setPushStatus('enabled')
      setPushMsg('Browser push alerts active.')
    } else if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'denied') {
      setPushStatus('denied')
    } else {
      setPushStatus('error')
      setPushMsg(res.reason || 'Could not enable push alerts.')
    }
  }

  return (
    <>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v)
            if (!open) void fetchNotifications()
          }}
          aria-label="Notifications"
          className="relative p-2 rounded-lg hover:bg-slate-100 text-adm-muted hover:text-adm-text transition-colors"
        >
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-semibold flex items-center justify-center leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden font-body">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-[#F8FAFC]">
              <p className="text-xs font-semibold text-[#0F172A]">
                Notifications {unreadCount > 0 ? `(${unreadCount} unread)` : ''}
              </p>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-[11px] font-medium text-[#2563EB] hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {items.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#64748B]">
                  No notifications yet.
                </div>
              ) : (
                items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void handleMarkRead(item)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-2.5 ${
                      item.is_read ? 'opacity-75' : 'bg-blue-50/35'
                    }`}
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        item.is_read ? 'bg-slate-200' : 'bg-[#2563EB]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#0F172A] truncate">{item.title}</p>
                        <span className="text-[10px] text-[#64748B] shrink-0">
                          {formatRelativeTime(item.created_at)}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] mt-0.5 line-clamp-2">{item.body}</p>
                    </div>
                  </button>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-2">
              {pushStatus === 'enabled' ? (
                <span className="text-[11px] font-medium text-emerald-700">
                  Browser push alerts active
                </span>
              ) : pushStatus === 'denied' ? (
                <span className="text-[11px] text-[#64748B]">
                  Browser notifications are blocked in site settings.
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleEnablePush}
                  disabled={pushStatus === 'enabling'}
                  className="text-[11px] font-semibold text-[#2563EB] hover:underline disabled:opacity-50"
                >
                  {pushStatus === 'enabling' ? 'Enabling...' : 'Enable Push Alerts'}
                </button>
              )}
              {pushMsg && pushStatus === 'error' && (
                <span className="text-[10px] text-rose-600 truncate">{pushMsg}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Foreground In-App Pop-Up Toast */}
      {toast && (
        <div
          role="status"
          className="fixed top-16 right-4 z-50 max-w-sm w-[calc(100%-2rem)] sm:w-full bg-white border border-slate-200 rounded-xl shadow-lg p-4 font-body flex items-start gap-3"
        >
          <div className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
          <div
            className="min-w-0 flex-1 cursor-pointer"
            onClick={() => {
              const href = toast.href
              setToast(null)
              if (href) router.push(href)
            }}
          >
            <p className="text-xs font-semibold text-[#0F172A] truncate">{toast.title}</p>
            <p className="text-xs text-[#475569] mt-0.5 line-clamp-2">{toast.body}</p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-slate-600 text-xs px-1"
          >
            &#10005;
          </button>
        </div>
      )}
    </>
  )
}
