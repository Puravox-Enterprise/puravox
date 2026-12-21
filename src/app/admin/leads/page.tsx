import LeadsManager from './LeadsManager'
import type { Metadata } from 'next'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { requireAdmin } from '@/lib/auth-server'

export const metadata: Metadata = {
  title: 'Leads Management',
}

export const dynamic = 'force-dynamic'

export default async function LeadsPage() {
  await requireAdmin('/admin/leads')
  const { data: leads, error } = await supabaseAdmin
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching leads:', error)
  }

  // Map database fields to the component's expected format if necessary
  const formattedLeads = (leads || []).map(lead => ({
    ...lead,
    _id: lead.id,
    createdAt: lead.created_at
  }))

  return <LeadsManager initialLeads={formattedLeads as any} />
}
