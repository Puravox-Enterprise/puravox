'use client'

import { useState, useEffect } from 'react'
import { auth } from '@/lib/firebase'

type FormData = {
  name: string
  email: string
  phone: string
  company: string
  scope: string
  otherScope: string
  budget: string
  message: string
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

const INITIAL: FormData = {
  name: '',
  email: '',
  phone: '',
  company: '',
  scope: '',
  otherScope: '',
  budget: '',
  message: '',
}

const SCOPES = [
  'Web Application Development',
  'Mobile Application Development',
  'SaaS Platform Architecture',
  'API & Backend Systems',
  'UI/UX Design & Prototyping',
  'DevOps & Cloud Infrastructure',
  'Other',
]

export default function LeadCaptureForm() {
  const [form, setForm] = useState<FormData>(INITIAL)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string>('')

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((user) => {
      if (user && user.email) {
        setForm((prev) => ({ ...prev, email: user.email! }))
      }
    })
    return () => unsub()
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('submitting')
    setError('')

    try {
      const payload = { ...form }
      if (payload.scope === 'Other' && payload.otherScope.trim()) {
        payload.scope = payload.otherScope.trim()
      }

      if (!auth.currentUser) {
        localStorage.setItem('pending_lead', JSON.stringify(payload))
        window.location.href = '/login?next=submit_lead'
        return
      }

      payload.email = auth.currentUser.email || payload.email

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const body = (await res.json()) as { error?: string }
        throw new Error(body?.error ?? 'Submission failed. Please try again.')
      }

      setStatus('success')
      setForm(INITIAL)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm font-body text-[#0F172A] ' +
    'placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 ' +
    'transition-colors duration-150'

  const labelClass = 'block text-xs font-semibold text-[#475569] mb-1.5 uppercase tracking-wide'

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-14 h-14 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center mb-5">
          <svg className="w-7 h-7 text-[#0D9488]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="font-display font-semibold text-xl text-[#0F172A] mb-2">
          Inquiry received.
        </h3>
        <p className="font-body text-sm text-[#475569] max-w-sm">
          Thank you for reaching out. Founder Mohammed Shafee V will respond within one business day.
        </p>
        <button
          onClick={() => setStatus('idle')}
          className="mt-6 text-sm font-semibold text-[#2563EB] hover:underline"
        >
          Submit another inquiry
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Name + Email + Phone */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full Name <span className="text-[#2563EB]">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Your full name"
            value={form.name}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Work Email <span className="text-[#2563EB]">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@company.com"
            value={form.email}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone Number <span className="text-[#2563EB]">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+91 00000 00000"
            value={form.phone}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>

      {/* Company + Scope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="company" className={labelClass}>
            Company <span className="text-[#2563EB]">*</span>
          </label>
          <input
            id="company"
            name="company"
            type="text"
            required
            autoComplete="organization"
            placeholder="Organisation name"
            value={form.company}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="scope" className={labelClass}>
            Project Scope <span className="text-[#2563EB]">*</span>
          </label>
          <select
            id="scope"
            name="scope"
            required
            value={form.scope}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">Select a service…</option>
            {SCOPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {form.scope === 'Other' && (
            <div className="mt-3">
              <label htmlFor="otherScope" className={labelClass}>
                Custom Scope <span className="text-[#2563EB]">*</span>
              </label>
              <input
                id="otherScope"
                name="otherScope"
                type="text"
                required
                placeholder="Describe your scope..."
                value={form.otherScope}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="budget" className={labelClass}>
            Estimated Budget <span className="text-[#2563EB]">*</span>
          </label>
          <select
            id="budget"
            name="budget"
            required
            value={form.budget}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">Select budget range...</option>
            <option value="₹10,000 - ₹50,000">₹10,000 - ₹50,000</option>
            <option value="₹50,000 - ₹1,00,000">₹50,000 - ₹1,00,000</option>
            <option value="₹1,00,000 - ₹5,00,000">₹1,00,000 - ₹5,00,000</option>
            <option value="₹5,00,000 - ₹10,00,000">₹5,00,000 - ₹10,00,000</option>
            <option value="> ₹10,00,000">&gt; ₹10,00,000</option>
          </select>
        </div>
      </div>

      {/* Message */}
      <div>
        <label htmlFor="message" className={labelClass}>
          Project Brief <span className="text-[#2563EB]">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="Describe your project goals, timeline, and any existing technical constraints…"
          value={form.message}
          onChange={handleChange}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Error */}
      {status === 'error' && <p className="text-sm text-red-600 font-body">{error}</p>}

      {/* Submit */}
      <button
        type="submit"
        disabled={status === 'submitting'}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg
                   bg-[#2563EB] text-white text-sm font-semibold font-body
                   hover:bg-[#1D4ED8] disabled:opacity-60 disabled:cursor-not-allowed
                   transition-colors duration-200 shadow-[0_10px_24px_-6px_rgba(37,99,235,0.4)]"
      >
        {status === 'submitting' ? 'Sending…' : 'Send Inquiry'}
      </button>
    </form>
  )
}
