import nodemailer, { type Transporter, type SendMailOptions } from 'nodemailer'

if (typeof window !== 'undefined') {
  throw new Error('email.ts must only be imported on the server.')
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puravox.tech'

function getTransporter() {
  const user = process.env.SMTP_USER?.trim()
  const pass = process.env.SMTP_PASS?.trim()
  if (!user || !pass) {
    console.warn('[email] SMTP_USER or SMTP_PASS is missing; email skipped.', {
      hasUser: Boolean(user),
      hasPass: Boolean(pass),
    })
    return null
  }

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com'
  const port = Number(process.env.SMTP_PORT || '465')

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })
}

async function sendMailLogged(
  transporter: Transporter,
  mailOptions: SendMailOptions,
  context: string
): Promise<void> {
  try {
    const info = await transporter.sendMail(mailOptions)
    console.log('[email] sent', {
      context,
      to: mailOptions.to,
      messageId: info.messageId,
    })
  } catch (err) {
    const e = err as { code?: string; responseCode?: number; message?: string }
    console.error('[email] sendMail failed', {
      context,
      to: mailOptions.to,
      code: e?.code,
      responseCode: e?.responseCode,
      message: e?.message || String(err),
    })
    throw err
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildAbsoluteUrl(href?: string): string {
  if (!href) return SITE_URL
  if (href.startsWith('http://') || href.startsWith('https://')) return href
  return `${SITE_URL}${href.startsWith('/') ? href : `/${href}`}`
}

function renderEmailShell(title: string, bodyHtml: string, ctaLabel?: string, ctaUrl?: string): string {
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `<p style="margin:24px 0 0;"><a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:8px;">${escapeHtml(ctaLabel)}</a></p>`
      : ''

  return `
  <div style="background:#F8FAFC;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F172A;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:32px;">
      <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#2563EB;text-transform:uppercase;letter-spacing:0.06em;">Puravox Enterprise</p>
      <h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#0F172A;">${escapeHtml(title)}</h1>
      <div style="font-size:14px;line-height:1.6;color:#475569;">${bodyHtml}</div>
      ${ctaBlock}
      <hr style="border:none;border-top:1px solid #E2E8F0;margin:28px 0 16px;" />
      <p style="margin:0;font-size:12px;color:#64748B;">Puravox Enterprise &bull; Melvisharam, Tamil Nadu, India &bull; puravox.tech</p>
    </div>
  </div>`
}

export interface AdminLeadEmailPayload {
  name: string
  email: string
  phone: string
  company: string
  scope: string
  budget: string
  message: string
}

export async function sendAdminLeadEmail(lead: AdminLeadEmailPayload): Promise<void> {
  const transporter = getTransporter()
  if (!transporter) return

  const to = process.env.ADMIN_ALERT_EMAIL?.trim() || 'puravoxceo@gmail.com'
  const from = process.env.SMTP_USER!.trim()

  const html = renderEmailShell(
    `New Lead: ${lead.company || lead.name}`,
    `
      <p style="margin:0 0 12px;">A new architecture audit / contact inquiry was submitted on puravox.tech:</p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <tr><td style="padding:6px 0;color:#64748B;width:110px;">Name</td><td style="padding:6px 0;color:#0F172A;font-weight:600;">${escapeHtml(lead.name)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748B;">Email</td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(lead.email)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748B;">Phone</td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(lead.phone)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748B;">Company</td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(lead.company)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748B;">Scope</td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(lead.scope)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748B;">Budget</td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(lead.budget)}</td></tr>
      </table>
      <p style="margin:14px 0 4px;color:#64748B;font-size:12px;">Project Brief:</p>
      <p style="margin:0;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px;color:#0F172A;white-space:pre-wrap;">${escapeHtml(lead.message)}</p>
    `,
    'Open Admin Leads',
    buildAbsoluteUrl('/admin/leads')
  )

  await sendMailLogged(
    transporter,
    {
      from: `"Puravox Enterprise" <${from}>`,
      to,
      replyTo: lead.email,
      subject: `[Puravox Lead] ${lead.company || lead.name} — ${lead.scope}`,
      text: `New Lead from ${lead.name} (${lead.email}, ${lead.phone})\nCompany: ${lead.company}\nScope: ${lead.scope}\nBudget: ${lead.budget}\n\n${lead.message}`,
      html,
    },
    'admin-lead'
  )
}

export async function sendClientWelcomeEmail({
  to,
  name,
}: {
  to: string
  name?: string | null
}): Promise<void> {
  const transporter = getTransporter()
  if (!transporter || !to) return

  const from = process.env.SMTP_USER!.trim()
  const greeting = name?.trim() ? `Hi ${escapeHtml(name.trim())},` : 'Hello,'

  const html = renderEmailShell(
    'Welcome to the Puravox Client Portal',
    `
      <p style="margin:0 0 12px;">${greeting}</p>
      <p style="margin:0 0 12px;">Your Puravox Enterprise client portal account is active. You can track project phases, inspect staging deliverables, approve milestones, and log change requests directly from your workspace.</p>
      <p style="margin:0;">If you need assistance at any time, reply directly to this email or reach us at puravoxceo@gmail.com.</p>
    `,
    'Open Client Portal',
    buildAbsoluteUrl('/user/dashboard')
  )

  await sendMailLogged(
    transporter,
    {
      from: `"Puravox Enterprise" <${from}>`,
      to,
      subject: 'Welcome to Puravox Enterprise Client Portal',
      text: `${name?.trim() ? `Hi ${name.trim()},` : 'Hello,'}\n\nYour Puravox Enterprise client portal account is active. Open your workspace at ${buildAbsoluteUrl('/user/dashboard')}.\n\nPuravox Enterprise`,
      html,
    },
    'client-welcome'
  )
}

export async function sendClientUpdateEmail({
  to,
  subject,
  heading,
  body,
  href,
}: {
  to: string
  subject: string
  heading: string
  body: string
  href?: string
}): Promise<void> {
  const transporter = getTransporter()
  if (!transporter || !to) return

  const from = process.env.SMTP_USER!.trim()
  const targetUrl = buildAbsoluteUrl(href || '/user/dashboard')

  const html = renderEmailShell(
    heading,
    `<p style="margin:0 0 12px;">${escapeHtml(body)}</p>`,
    'View in Client Portal',
    targetUrl
  )

  await sendMailLogged(
    transporter,
    {
      from: `"Puravox Enterprise" <${from}>`,
      to,
      subject,
      text: `${heading}\n\n${body}\n\nView in Client Portal: ${targetUrl}`,
      html,
    },
    'client-update'
  )
}
