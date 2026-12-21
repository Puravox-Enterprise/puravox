'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import Image from 'next/image'
import logoImg from '@/assets/favicon.png'
import NotificationBell from '@/components/notifications/NotificationBell'
import PushOptInPrompt from '@/components/notifications/PushOptInPrompt'

const USER_NAV = [
  { label: 'Dashboard', href: '/user/dashboard' },
  { label: 'Active Projects', href: '/user/dashboard#active-projects' },
  { label: 'Support & Change Requests', href: '/user/support' },
  { label: 'New Project / Audit', href: '/audit' },
]

export default function UserLayoutClient({
  children,
}: {
  children: React.ReactNode
}) {
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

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

        if (!res.ok || !body.authenticated || body.role !== 'user') {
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
    setDrawerOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/session', { method: 'DELETE' })
    } catch (err) {
      console.error('Failed to clear session cookie:', err)
    }
    await auth.signOut()
    setDrawerOpen(false)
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
    <div className="flex min-h-screen bg-adm-bg text-adm-text admin-scrollbar relative flex-col">
      {/* Topbar */}
      <header className="sticky top-0 z-30 h-16 sm:h-20 flex items-center justify-between px-4 sm:px-6 lg:px-10 border-b border-adm-border bg-adm-bg/90 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text hover:border-adm-accent/50 transition-colors shrink-0"
          >
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <Link href="/user/dashboard" className="flex items-center gap-2.5 min-w-0">
            <Image
              src={logoImg}
              alt="Puravox Logo"
              width={60}
              height={40}
              className="w-[48px] h-[32px] sm:w-[60px] sm:h-[40px] object-contain shrink-0"
            />
            <p className="font-display font-bold text-xl sm:text-2xl tracking-tight text-adm-text hidden sm:block truncate">
              Pura<span className="text-pv-blue">vox</span>.
            </p>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <NotificationBell />
          <button
            type="button"
            onClick={handleSignOut}
            className="text-xs sm:text-sm font-medium text-adm-muted hover:text-adm-accent transition-colors font-body bg-adm-surface border border-adm-border px-3 sm:px-4 py-2 rounded-lg whitespace-nowrap"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Slide-over Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-label="Client Portal Navigation"
            className="relative z-10 w-72 max-w-[85vw] bg-white border-r border-slate-200 min-h-screen flex flex-col justify-between shadow-xl"
          >
            <div>
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Image
                    src={logoImg}
                    alt="Puravox Logo"
                    width={48}
                    height={32}
                    className="w-[48px] h-[32px] object-contain"
                  />
                  <span className="font-display font-bold text-lg text-[#0F172A]">
                    Client Portal
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <nav className="p-4 space-y-1 font-body">
                {USER_NAV.map((item) => {
                  const isHashLink = item.href.includes('#')
                  const active = !isHashLink && (pathname === item.href || (item.href !== '/user/dashboard' && pathname.startsWith(`${item.href}/`)))
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        active
                          ? 'bg-blue-50 text-[#2563EB] font-semibold'
                          : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </nav>
            </div>

            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-[#F8FAFC] text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors font-body"
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 overflow-x-hidden">
        {children}
      </main>
      <PushOptInPrompt audience="user" />
    </div>
  )
}
