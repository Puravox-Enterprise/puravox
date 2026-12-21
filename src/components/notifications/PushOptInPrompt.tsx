'use client'

import { useEffect, useState } from 'react'
import { registerAndSubscribePush } from '@/lib/notifications/fcm-client'

const DISMISS_STORAGE_KEY = 'puravox_push_prompt_dismissed_at'
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

interface PushOptInPromptProps {
  audience: 'admin' | 'user'
}

export default function PushOptInPrompt({ audience }: PushOptInPromptProps) {
  const [visible, setVisible] = useState(false)
  const [isEnabling, setIsEnabling] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      !('serviceWorker' in navigator)
    ) {
      return
    }

    if (Notification.permission !== 'default') {
      return
    }

    try {
      const dismissedRaw = localStorage.getItem(DISMISS_STORAGE_KEY)
      if (dismissedRaw) {
        const dismissedAt = Number(dismissedRaw)
        if (Number.isFinite(dismissedAt) && Date.now() - dismissedAt < SNOOZE_MS) {
          return
        }
      }
    } catch {
      // Ignore storage access errors
    }

    const timer = setTimeout(() => {
      setVisible(true)
    }, 1500)

    return () => clearTimeout(timer)
  }, [])

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()))
    } catch {
      // Ignore storage access errors
    }
    setVisible(false)
  }

  const handleEnable = async () => {
    setIsEnabling(true)
    setStatus('idle')
    setErrorMsg('')

    try {
      const res = await registerAndSubscribePush()
      if (res.ok) {
        setStatus('success')
        setTimeout(() => {
          setVisible(false)
        }, 800)
      } else {
        setStatus('error')
        setErrorMsg(res.reason || 'Could not enable alerts.')
      }
    } catch (err) {
      setStatus('error')
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Could not enable alerts.'
      )
    } finally {
      setIsEnabling(false)
    }
  }

  if (!visible) return null

  const title =
    audience === 'admin' ? 'Never miss a lead' : 'Get live project updates'
  const description =
    audience === 'admin'
      ? 'Get instant on-screen alerts for new #contact and /audit inquiries, even when this tab is closed.'
      : 'Receive instant screen & lock-screen alerts for milestone updates, deliverables, and invoice status.'

  return (
    <div
      role="dialog"
      aria-label="Enable push notifications"
      className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-w-sm z-50 bg-white border border-slate-200 rounded-xl shadow-lg p-4 sm:p-5 font-body"
    >
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Close notification prompt"
        className="absolute top-3 right-3 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
      >
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="flex items-start gap-3.5 pr-5">
        <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] border border-blue-200 text-[#2563EB] flex items-center justify-center shrink-0">
          <svg
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-display font-semibold text-sm text-[#0F172A]">{title}</p>
          <p className="text-xs text-[#475569] leading-relaxed mt-1">{description}</p>

          {status === 'success' ? (
            <p className="mt-3 text-xs font-semibold text-emerald-700">
              Alerts enabled for this device.
            </p>
          ) : (
            <>
              {status === 'error' && errorMsg && (
                <p className="mt-2 text-[11px] text-rose-600">{errorMsg}</p>
              )}
              <div className="mt-3.5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleEnable}
                  disabled={isEnabling}
                  className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-60"
                >
                  {isEnabling ? 'Enabling...' : 'Enable Alerts'}
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#475569] text-xs font-medium hover:text-[#0F172A] hover:border-slate-300 transition-colors"
                >
                  Not now
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
