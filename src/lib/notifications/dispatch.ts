import { supabaseAdmin } from '@/lib/supabase-admin'
import {
  sendAdminLeadEmail,
  sendClientUpdateEmail,
  type AdminLeadEmailPayload,
} from './email'
import { sendFcmPush } from './fcm-admin'

if (typeof window !== 'undefined') {
  throw new Error('dispatch.ts must only be imported on the server.')
}

async function fireAdminWebhook(lead: AdminLeadEmailPayload): Promise<void> {
  const webhookUrl = process.env.ADMIN_ALERT_WEBHOOK_URL?.trim()
  if (!webhookUrl) return

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'lead.submitted',
        source: 'puravox.tech',
        lead,
        timestamp: new Date().toISOString(),
      }),
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timer)
  }
}

export async function notifyAdminLead(lead: AdminLeadEmailPayload): Promise<void> {
  const title = `New Lead: ${lead.company || lead.name}`
  const body = `${lead.name} (${lead.email}) — ${lead.scope} (${lead.budget})`
  const href = '/admin/leads'

  // 1. Persist in-app notification row first (source of truth)
  const { error: dbErr } = await supabaseAdmin.from('notifications').insert([
    {
      recipient_role: 'admin',
      recipient_email: null,
      type: 'lead_submitted',
      title,
      body,
      href,
      metadata: {
        name: lead.name,
        email: lead.email,
        company: lead.company,
        scope: lead.scope,
        budget: lead.budget,
      },
    },
  ])

  if (dbErr) {
    console.error('[notifyAdminLead] DB insert failed:', dbErr.message)
  }

  // 2. Fetch admin FCM tokens
  const { data: tokenRows } = await supabaseAdmin
    .from('fcm_tokens')
    .select('token')
    .eq('role', 'admin')

  const tokens = (tokenRows || []).map((r) => String(r.token))

  // 3. Fan out external channels cleanly without failing the primary request
  const results = await Promise.allSettled([
    sendAdminLeadEmail(lead),
    fireAdminWebhook(lead),
    sendFcmPush({ tokens, title, body, href, type: 'lead_submitted' }),
  ])

  results.forEach((res, idx) => {
    if (res.status === 'rejected') {
      console.error(`[notifyAdminLead] Channel ${idx} failed:`, res.reason)
    }
  })
}

export interface AdminEventInput {
  type: 'phase_signoff_changed' | 'change_request_created'
  title: string
  body: string
  href: string
  metadata?: Record<string, unknown>
  emailSubject?: string
}

export async function notifyAdminEvent({
  type,
  title,
  body,
  href,
  metadata = {},
  emailSubject,
}: AdminEventInput): Promise<void> {
  const adminEmail = process.env.ADMIN_ALERT_EMAIL?.trim() || 'puravoxceo@gmail.com'

  const { error: dbErr } = await supabaseAdmin.from('notifications').insert([
    {
      recipient_role: 'admin',
      recipient_email: null,
      type,
      title,
      body,
      href,
      metadata,
    },
  ])

  if (dbErr) {
    console.error('[notifyAdminEvent] DB insert failed:', dbErr.message)
  }

  const { data: tokenRows } = await supabaseAdmin
    .from('fcm_tokens')
    .select('token')
    .eq('role', 'admin')

  const tokens = (tokenRows || []).map((r) => String(r.token))

  const results = await Promise.allSettled([
    sendFcmPush({ tokens, title, body, href, type }),
    sendClientUpdateEmail({
      to: adminEmail,
      subject: emailSubject || `[Puravox Admin] ${title}`,
      heading: title,
      body,
      href,
    }),
  ])

  results.forEach((res, idx) => {
    if (res.status === 'rejected') {
      console.error(`[notifyAdminEvent] Channel ${idx} failed:`, res.reason)
    }
  })
}

export interface ClientEventInput {
  recipientEmail: string
  type: 'project_updated' | 'invoice_paid' | 'deliverable_added' | 'change_request_updated'
  title: string
  body: string
  href: string
  metadata?: Record<string, unknown>
  emailSubject?: string
}

export async function notifyClientEvent({
  recipientEmail,
  type,
  title,
  body,
  href,
  metadata = {},
  emailSubject,
}: ClientEventInput): Promise<void> {
  const cleanEmail = recipientEmail.trim().toLowerCase()
  if (!cleanEmail) return

  // 1. Persist per-user notification row (isolated by recipient_email)
  const { error: dbErr } = await supabaseAdmin.from('notifications').insert([
    {
      recipient_role: 'user',
      recipient_email: cleanEmail,
      type,
      title,
      body,
      href,
      metadata,
    },
  ])

  if (dbErr) {
    console.error('[notifyClientEvent] DB insert failed:', dbErr.message)
  }

  // 2. Fetch all FCM device tokens belonging to this specific client email
  const { data: tokenRows } = await supabaseAdmin
    .from('fcm_tokens')
    .select('token')
    .eq('role', 'user')
    .eq('email', cleanEmail)

  const tokens = (tokenRows || []).map((r) => String(r.token))

  // 3. Fan out FCM push + transactional email cleanly
  const results = await Promise.allSettled([
    sendFcmPush({ tokens, title, body, href, type }),
    sendClientUpdateEmail({
      to: cleanEmail,
      subject: emailSubject || `${title} — Puravox Enterprise`,
      heading: title,
      body,
      href,
    }),
  ])

  results.forEach((res, idx) => {
    if (res.status === 'rejected') {
      console.error(`[notifyClientEvent] Channel ${idx} failed:`, res.reason)
    }
  })
}
