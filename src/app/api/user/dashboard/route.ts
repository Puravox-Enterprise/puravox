import { NextResponse } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET() {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  const email = session.email.toLowerCase()

  const [{ data: projects, error: projErr }, { data: leads, error: leadsErr }] = await Promise.all([
    supabaseAdmin
      .from('projects')
      .select('project_id, client, title, phase, progress, due_date, health')
      .ilike('client_email', email)
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('leads')
      .select('id, name, scope, budget, status, created_at')
      .ilike('email', email)
      .in('status', ['New', 'Contacted', 'Qualified'])
      .order('created_at', { ascending: false }),
  ])

  if (projErr) console.error('[GET /api/user/dashboard] Projects error:', projErr)
  if (leadsErr) console.error('[GET /api/user/dashboard] Leads error:', leadsErr)

  return NextResponse.json(
    {
      projects: projects || [],
      pendingLeads: leads || [],
      userName: email.split('@')[0] || 'Client',
    },
    { status: 200 }
  )
}
