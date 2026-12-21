import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { notifyAdminLead } from '@/lib/notifications/dispatch'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000 // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 5
const ipRequestLog = new Map<string, number[]>()

function getClientIp(request: NextRequest): string {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) {
    const first = xff.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const cutoff = now - RATE_LIMIT_WINDOW_MS
  const recent = (ipRequestLog.get(ip) || []).filter((ts) => ts > cutoff)

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] || now
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000))
    ipRequestLog.set(ip, recent)
    return { allowed: false, retryAfterSec }
  }

  recent.push(now)
  ipRequestLog.set(ip, recent)
  if (ipRequestLog.size > 5000) {
    for (const [key, timestamps] of ipRequestLog.entries()) {
      if (timestamps.every((ts) => ts <= cutoff)) {
        ipRequestLog.delete(key)
      }
    }
  }
  return { allowed: true, retryAfterSec: 0 }
}

const MAX_LENGTHS = {
  name: 120,
  email: 254,
  phone: 32,
  company: 160,
  scope: 120,
  budget: 80,
  message: 4000,
} as const

/* ─────────────────────────────────────────────────────────────────
   POST /api/leads
   Public endpoint — handles contact form submission and writes to Supabase.
   ───────────────────────────────────────────────────────────────── */
export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request)
    const rateCheck = checkRateLimit(clientIp)
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateCheck.retryAfterSec) },
        }
      )
    }

    const body = (await request.json()) as Record<string, unknown>

    // Silent honeypot check for automated bot submissions
    const honeypot =
      (typeof body.website === 'string' && body.website.trim().length > 0) ||
      (typeof body._gotcha === 'string' && body._gotcha.trim().length > 0)
    if (honeypot) {
      return NextResponse.json(
        { ok: true, success: true, message: 'Lead created successfully' },
        { status: 201 }
      )
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const company = typeof body.company === 'string' ? body.company.trim() : ''
    const scope = typeof body.scope === 'string' ? body.scope.trim() : ''
    const budget = typeof body.budget === 'string' ? body.budget.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''

    // Required field validation
    const missing: string[] = []
    if (!name) missing.push('name')
    if (!email) missing.push('email')
    if (!phone) missing.push('phone')
    if (!company) missing.push('company')
    if (!scope) missing.push('scope')
    if (!budget) missing.push('budget')
    if (!message) missing.push('message')

    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missing.join(', ')}` },
        { status: 400 }
      )
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }

    if (
      name.length > MAX_LENGTHS.name ||
      email.length > MAX_LENGTHS.email ||
      phone.length > MAX_LENGTHS.phone ||
      company.length > MAX_LENGTHS.company ||
      scope.length > MAX_LENGTHS.scope ||
      budget.length > MAX_LENGTHS.budget ||
      message.length > MAX_LENGTHS.message
    ) {
      return NextResponse.json(
        { error: 'One or more fields exceed the maximum allowed length.' },
        { status: 400 }
      )
    }

    // Insert into Supabase
    const { error } = await supabaseAdmin
      .from('leads')
      .insert([
        {
          name,
          email,
          phone,
          company,
          scope,
          budget,
          message,
          status: 'New',
        },
      ])

    if (error) {
      console.error('[POST /api/leads] Supabase error:', error)
      return NextResponse.json(
        { error: 'Database error. Please try again later.' },
        { status: 500 }
      )
    }

    await notifyAdminLead({ name, email, phone, company, scope, budget, message }).catch((err) => {
      console.error('[POST /api/leads] Notification dispatch failed:', err)
    })

    return NextResponse.json(
      {
        ok: true,
        success: true,
        message: 'Lead created successfully',
      },
      { status: 201 }
    )
  } catch (err: unknown) {
    console.error('[POST /api/leads] Error:', err)
    return NextResponse.json(
      { error: 'Invalid request payload or internal server error.' },
      { status: 400 }
    )
  }
}
