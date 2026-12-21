'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import logoImg from '@/assets/favicon.png'
import { auth } from '@/lib/firebase'
import { onAuthStateChanged, type User } from 'firebase/auth'

const NAV_LINKS = [
  { label: 'Home',     href: '/'         },
  { label: 'Services', href: '/services' },
  { label: 'Work',     href: '/work'     },
  { label: 'Products', href: '/products' },
  { label: 'Insights', href: '/insights' },
  { label: 'About',    href: '/about'    },
]

export default function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthLoading(false)
    })
    return () => unsub()
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200'
          : 'bg-[#F8FAFC]/90 backdrop-blur-md border-b border-slate-200/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#0F172A] hover:opacity-90 transition-opacity"
        >
          <Image
            src={logoImg}
            alt="Puravox Logo"
            width={72}
            height={48}
            className="w-[72px] h-[48px] object-contain"
            priority
          />
          <span>
            Pura<span className="text-[#2563EB]">vox</span>.
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map(({ label, href }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))
            return (
              <Link
                key={href}
                href={href}
                className={`font-body text-sm font-medium transition-colors ${
                  active ? 'text-[#2563EB] font-semibold' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Account Icon + CTA */}
        <div className="hidden md:flex items-center gap-3">
          {!authLoading && (
            <Link
              href="/login"
              aria-label="Account / Dashboard"
              title="Account / Dashboard"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                user
                  ? 'border-blue-200 bg-blue-50 text-[#2563EB] hover:bg-blue-100'
                  : 'border-slate-200 bg-white/90 text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB]'
              }`}
            >
              <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.9} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </Link>
          )}
          <Link
            href="/audit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-medium font-body hover:bg-[#1D4ED8] transition-colors"
          >
            Book audit
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span
            className={`block w-6 h-px bg-[#0F172A] transition-transform duration-200 ${
              menuOpen ? 'translate-y-2.5 rotate-45' : ''
            }`}
          />
          <span
            className={`block w-6 h-px bg-[#0F172A] transition-opacity duration-200 ${
              menuOpen ? 'opacity-0' : ''
            }`}
          />
          <span
            className={`block w-6 h-px bg-[#0F172A] transition-transform duration-200 ${
              menuOpen ? '-translate-y-2.5 -rotate-45' : ''
            }`}
          />
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-t border-slate-200 px-6 py-6 flex flex-col gap-5 shadow-lg">
          {NAV_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="font-body text-base font-medium text-[#0F172A] hover:text-[#2563EB] transition-colors"
            >
              {label}
            </Link>
          ))}
          {!authLoading && (
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              aria-label="Account / Dashboard"
              title="Account / Dashboard"
              className="inline-flex items-center gap-2.5 font-body text-base font-medium text-[#0F172A] hover:text-[#2563EB] transition-colors"
            >
              <span className="w-8 h-8 rounded-full border border-slate-200 bg-[#F8FAFC] flex items-center justify-center text-[#2563EB]">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.9} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </span>
              <span className="text-sm text-[#475569]">Account</span>
            </Link>
          )}
          <Link
            href="/audit"
            onClick={() => setMenuOpen(false)}
            className="mt-2 inline-flex justify-center px-5 py-3 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
          >
            Book Architecture Audit
          </Link>
        </div>
      )}
    </header>
  )
}
