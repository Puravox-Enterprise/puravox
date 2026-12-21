import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import CmsManager from './CmsManager'

export const metadata: Metadata = {
  title: 'CMS & Catalog',
}

export const dynamic = 'force-dynamic'

export default async function AdminCmsPage() {
  await requireAdmin('/admin/cms')

  const [teamRes, casesRes, productsRes, founderAssetRes] = await Promise.all([
    supabaseAdmin
      .from('team_members')
      .select('*, media_assets(public_url, alt_text)')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabaseAdmin
      .from('case_studies')
      .select('*, media_assets(public_url, alt_text)')
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('products')
      .select('*, media_assets(public_url, alt_text)')
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('media_assets')
      .select('public_url')
      .eq('entity_type', 'founder')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  return (
    <CmsManager
      initialTeam={teamRes.data || []}
      initialCases={casesRes.data || []}
      initialProducts={productsRes.data || []}
      initialFounderPhoto={founderAssetRes.data?.public_url || null}
    />
  )
}
