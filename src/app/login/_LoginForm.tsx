'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  type User,
} from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'
import Image from 'next/image'
import logoImg from '@/assets/favicon.png'

function getSafeNextPath(raw: string | null): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return null
  }
  if (/[\x00-\x1f]/.test(trimmed) || trimmed.includes('://')) {
    return null
  }
  try {
    const parsed = new URL(trimmed, 'https://www.puravox.tech')
    if (parsed.origin !== 'https://www.puravox.tech') return null
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return null
  }
}

function mapAuthError(err: unknown, fallback: string): string {
  const code = (err as { code?: string })?.code || ''
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    default:
      return err instanceof Error ? err.message : fallback
  }
}

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get('next')

  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const handleAuthSuccess = async (user: User) => {
    setStatusMsg('Verifying session & permissions...')

    const idToken = await user.getIdToken()
    const userEmail = user.email?.toLowerCase() || ''

    const sessionRes = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    })

    if (!sessionRes.ok) {
      const errBody = (await sessionRes.json().catch(() => ({}))) as { error?: string }
      throw new Error(errBody.error || 'Account verification failed. Please try again.')
    }

    const { role } = (await sessionRes.json()) as { role?: 'admin' | 'user' }

    setStatusMsg('Authorisation successful. Redirecting...')

    const safeNext = getSafeNextPath(nextPath)
    if (nextPath === 'submit_lead') {
      const pendingStr = localStorage.getItem('pending_lead')
      if (pendingStr) {
        setStatusMsg('Finalizing your submission...')
        try {
          const payload = JSON.parse(pendingStr) as Record<string, unknown>
          payload.email = userEmail || payload.email
          await fetch('/api/leads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
          localStorage.removeItem('pending_lead')
        } catch (e) {
          console.error('Auto-submit failed:', e)
        }
      }
      router.push('/user/dashboard')
    } else if (safeNext) {
      router.push(safeNext)
    } else if (role === 'admin') {
      router.push('/admin/dashboard')
    } else {
      router.push('/user/dashboard')
    }
  }

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      if (u) {
        handleAuthSuccess(u).catch(console.error)
      }
    })
    return () => unsub()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setError('Email and password are required.')
      return
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setError('Please enter your full name.')
        return
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.')
        return
      }
      // eslint-disable-next-line security/detect-possible-timing-attacks -- Client-side form confirmation check
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
    }

    setLoading(true)
    setStatusMsg(mode === 'signup' ? 'Creating your account...' : 'Authenticating...')

    try {
      if (mode === 'signup') {
        const result = await createUserWithEmailAndPassword(auth, trimmedEmail, password)
        await updateProfile(result.user, { displayName: fullName.trim() })
        await handleAuthSuccess(result.user)
      } else {
        const result = await signInWithEmailAndPassword(auth, trimmedEmail, password)
        await handleAuthSuccess(result.user)
      }
    } catch (err: unknown) {
      console.error('[Auth Error]', err)
      setError(
        mapAuthError(
          err,
          mode === 'signup' ? 'Account creation failed.' : 'Authentication failed.'
        )
      )
    } finally {
      setLoading(false)
      setStatusMsg('')
    }
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setError('')
    setStatusMsg('Connecting to Google...')

    try {
      const result = await signInWithPopup(auth, googleProvider)
      await handleAuthSuccess(result.user)
    } catch (err: unknown) {
      console.error('[Google Sign-In Error]', err)
      const code = (err as { code?: string })?.code
      if (code !== 'auth/popup-closed-by-user') {
        setError(mapAuthError(err, 'Google authentication failed.'))
      }
    } finally {
      setLoading(false)
      setStatusMsg('')
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md font-body">
        {/* Logo Section */}
        <div className="text-center mb-8 flex flex-col items-center">
          <Image
            src={logoImg}
            alt="Puravox Logo"
            width={120}
            height={80}
            className="w-[120px] h-[80px] object-contain mb-3"
            priority
          />
          <p className="font-display font-semibold text-4xl tracking-tight text-[#0F172A]">
            Pura<span className="text-[#2563EB]">vox</span>.
          </p>
          <p className="text-xs text-[#64748B] mt-1">Puravox Enterprise Portal</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-8">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F1F5F9] border border-slate-200 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('signin')
                  setError('')
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'signin'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup')
                  setError('')
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'signup'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Create Account
              </button>
            </div>

            <h2 className="text-lg font-display font-bold text-[#0F172A] mb-5">
              {mode === 'signin' ? 'Sign In to Your Portal' : 'Create Client Portal Account'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1.5 uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-colors"
                    placeholder="Your full name"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5 uppercase tracking-wider">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-colors"
                  placeholder="name@company.com"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5 uppercase tracking-wider">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-colors"
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                  required
                />
              </div>

              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1.5 uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-colors"
                    placeholder="Re-enter password"
                    required
                  />
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-lg">
                  {error}
                </div>
              )}

              {statusMsg && (
                <div className="text-[#2563EB] text-xs font-medium animate-pulse">
                  {statusMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {loading
                  ? mode === 'signup'
                    ? 'Creating Account...'
                    : 'Authenticating...'
                  : mode === 'signup'
                    ? 'Create Account'
                    : 'Sign In with Email'}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-center space-x-4">
              <div className="h-px bg-slate-200 flex-1" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] font-body">
                Or continue with
              </span>
              <div className="h-px bg-slate-200 flex-1" />
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              type="button"
              className="w-full mt-6 flex items-center justify-center gap-3 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#0F172A] font-semibold text-sm py-3 rounded-lg transition-colors shadow-sm disabled:opacity-50"
            >
              <svg width="20" height="20" viewBox="0 0 48 48" className="w-5 h-5">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              Google
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
