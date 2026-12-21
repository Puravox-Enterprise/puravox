import { supabaseAdmin } from './supabase-admin'

export interface TeamMemberRecord {
  id: string
  full_name: string
  role_title: string
  bio: string
  portfolio_url: string | null
  image_asset_id: string | null
  image_url: string | null
  image_alt: string
  display_order: number
  is_active: boolean
}

export interface CaseStudyRecord {
  id: string
  slug: string
  title: string
  client_name: string
  live_url: string | null
  summary: string
  challenge: string
  architecture: string
  highlights: string[]
  cover_asset_id: string | null
  cover_url: string | null
  cover_alt: string
  featured: boolean
}

export interface ProductRecord {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  live_url: string | null
  status: string
  stack_tags: string[]
  cover_asset_id: string | null
  cover_url: string | null
  cover_alt: string
  featured: boolean
}

type JoinedAsset = { public_url?: string | null; alt_text?: string | null } | null

function resolveAltText(rawAlt: string | null | undefined, fallback: string): string {
  const trimmed = rawAlt?.trim() || ''
  if (!trimmed) return fallback
  // Reject raw image filenames (e.g. logo.png, hakeem_app_icon_1785301807637.jpg)
  if (/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(trimmed)) {
    return fallback
  }
  return trimmed
}

export async function getTeamMembers(): Promise<TeamMemberRecord[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('team_members')
      .select('*, media_assets(public_url, alt_text)')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true })

    if (error || !data) return []

    return data.map((row) => {
      const asset = row.media_assets as JoinedAsset
      return {
        id: row.id,
        full_name: row.full_name,
        role_title: row.role_title,
        bio: row.bio || '',
        portfolio_url: row.portfolio_url || null,
        image_asset_id: row.image_asset_id || null,
        image_url: asset?.public_url || null,
        image_alt: asset?.alt_text || row.full_name,
        display_order: row.display_order ?? 0,
        is_active: Boolean(row.is_active),
      }
    })
  } catch (err) {
    console.error('[catalog-data] getTeamMembers failed:', err)
    return []
  }
}

export async function getCaseStudies(): Promise<CaseStudyRecord[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('case_studies')
      .select('*, media_assets(public_url, alt_text)')
      .order('created_at', { ascending: false })

    if (error || !data) return []

    return data.map((row) => {
      const asset = row.media_assets as JoinedAsset
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        client_name: row.client_name,
        live_url: row.live_url || null,
        summary: row.summary || '',
        challenge: row.challenge || '',
        architecture: row.architecture || '',
        highlights: Array.isArray(row.highlights) ? row.highlights : [],
        cover_asset_id: row.cover_asset_id || null,
        cover_url: asset?.public_url || null,
        cover_alt: resolveAltText(asset?.alt_text, `${row.title} — case study by Puravox Enterprise`),
        featured: Boolean(row.featured),
      }
    })
  } catch (err) {
    console.error('[catalog-data] getCaseStudies failed:', err)
    return []
  }
}

export async function getCaseStudyBySlug(slug: string): Promise<CaseStudyRecord | undefined> {
  try {
    const { data, error } = await supabaseAdmin
      .from('case_studies')
      .select('*, media_assets(public_url, alt_text)')
      .eq('slug', slug)
      .single()

    if (error || !data) return undefined

    const asset = data.media_assets as JoinedAsset
    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      client_name: data.client_name,
      live_url: data.live_url || null,
      summary: data.summary || '',
      challenge: data.challenge || '',
      architecture: data.architecture || '',
      highlights: Array.isArray(data.highlights) ? data.highlights : [],
      cover_asset_id: data.cover_asset_id || null,
      cover_url: asset?.public_url || null,
      cover_alt: resolveAltText(asset?.alt_text, `${data.title} — case study by Puravox Enterprise`),
      featured: Boolean(data.featured),
    }
  } catch (err) {
    console.error('[catalog-data] getCaseStudyBySlug failed:', err)
    return undefined
  }
}

export async function getProducts(): Promise<ProductRecord[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*, media_assets(public_url, alt_text)')
      .order('created_at', { ascending: false })

    if (error || !data) return []

    return data.map((row) => {
      const asset = row.media_assets as JoinedAsset
      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        tagline: row.tagline || '',
        description: row.description || '',
        live_url: row.live_url || null,
        status: row.status || 'Production',
        stack_tags: Array.isArray(row.stack_tags) ? row.stack_tags : [],
        cover_asset_id: row.cover_asset_id || null,
        cover_url: asset?.public_url || null,
        cover_alt: resolveAltText(asset?.alt_text, `${row.name} — software product by Puravox Enterprise`),
        featured: Boolean(row.featured),
      }
    })
  } catch (err) {
    console.error('[catalog-data] getProducts failed:', err)
    return []
  }
}

export async function getFounderPhoto(): Promise<{ url: string; alt: string } | null> {
  try {
    const { data: founderAsset } = await supabaseAdmin
      .from('media_assets')
      .select('public_url, alt_text')
      .eq('entity_type', 'founder')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (founderAsset?.public_url) {
      return {
        url: founderAsset.public_url,
        alt: founderAsset.alt_text || 'Mohammed Shafee V',
      }
    }

    const { data: founderMember } = await supabaseAdmin
      .from('team_members')
      .select('full_name, media_assets(public_url, alt_text)')
      .eq('is_active', true)
      .or('full_name.ilike.%shafee%,role_title.ilike.%founder%')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    const memberAsset = founderMember?.media_assets as JoinedAsset
    if (memberAsset?.public_url) {
      return {
        url: memberAsset.public_url,
        alt: memberAsset.alt_text || founderMember?.full_name || 'Mohammed Shafee V',
      }
    }

    return null
  } catch (err) {
    console.error('[catalog-data] getFounderPhoto failed:', err)
    return null
  }
}
