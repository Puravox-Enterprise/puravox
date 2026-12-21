'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/admin/Sidebar'
import NotificationBell from '@/components/notifications/NotificationBell'
import PushOptInPrompt from '@/components/notifications/PushOptInPrompt'
import { auth } from '@/lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push('/login')
        return
      }

      try {
        const res = await fetch('/api/auth/session', { cache: 'no-store' })
        const body = (await res.json().catch(() => ({}))) as {
          authenticated?: boolean
          role?: string
        }

        if (!res.ok || !body.authenticated || body.role !== 'admin') {
          router.push('/login')
        } else {
          setLoading(false)
        }
      } catch {
        router.push('/login')
      }
    })

    return () => unsubscribe()
  }, [router])

  useEffect(() => {
    if (!sidebarOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [sidebarOpen])

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/session', { method: 'DELETE' })
    } catch (err) {
      console.error('Failed to clear session cookie:', err)
    }
    await auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-adm-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-adm-accent border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-adm-bg text-adm-text admin-scrollbar relative">

      {/* Sidebar overlay wrapper */}
      <div
        className={`fixed inset-y-0 left-0 z-40 transform lg:transform-none lg:opacity-100 transition-all duration-300 ${
          sidebarOpen ? 'translate-x-0 opacity-100' : '-translate-x-full lg:translate-x-0'
        } lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto admin-scrollbar`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Mobile sidebar backdrop overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Topbar */}
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between px-4 sm:px-6 border-b border-adm-border bg-adm-bg/90 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            {/* Hamburger menu for mobile */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/5 text-adm-muted hover:text-adm-text transition-colors"
              aria-label="Open navigation"
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <p className="text-sm font-medium text-adm-muted font-body">
              Operations Console
            </p>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />

            {/* Sign Out Button */}
            <button 
              onClick={handleSignOut}
              className="text-xs font-medium text-adm-muted hover:text-adm-accent transition-colors ml-2 font-body flex items-center gap-1 bg-adm-surface border border-adm-border px-3 py-1.5 rounded-lg"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {children}
        </main>
      </div>
      <PushOptInPrompt audience="admin" />
    </div>
  )
}
