import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'

const ALLOWED_TABLES = new Set(['team_members', 'case_studies', 'products'])

export async function GET() {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  const [teamRes, casesRes, productsRes] = await Promise.all([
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
  ])

  return NextResponse.json(
    {
      teamMembers: teamRes.data || [],
      caseStudies: casesRes.data || [],
      products: productsRes.data || [],
    },
    { status: 200 }
  )
}

export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json()) as {
      table?: string
      payload?: Record<string, unknown>
    }
    const table = body.table?.trim() || ''
    const payload = body.payload || {}

    if (!ALLOWED_TABLES.has(table)) {
      return NextResponse.json({ error: 'Invalid CMS table.' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from(table)
      .insert([payload])
      .select('*, media_assets(public_url, alt_text)')
      .single()

    if (error || !data) {
      console.error(`[POST /api/admin/cms] (${table}) Error:`, error)
      return NextResponse.json({ error: error?.message || 'Failed to create record.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true, item: data }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/admin/cms] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json()) as {
      table?: string
      id?: string
      payload?: Record<string, unknown>
    }
    const table = body.table?.trim() || ''
    const id = body.id?.trim() || ''
    const payload = body.payload || {}

    if (!ALLOWED_TABLES.has(table) || !id) {
      return NextResponse.json({ error: 'Valid table and id are required.' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from(table)
      .update(payload)
      .eq('id', id)
      .select('*, media_assets(public_url, alt_text)')
      .single()

    if (error || !data) {
      console.error(`[PATCH /api/admin/cms] (${table}) Error:`, error)
      return NextResponse.json({ error: error?.message || 'Failed to update record.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true, item: data }, { status: 200 })
  } catch (err) {
    console.error('[PATCH /api/admin/cms] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession()
  if (!session) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  if (session.role !== 'admin') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })

  try {
    const body = (await request.json().catch(() => ({}))) as { table?: string; id?: string }
    const table = body.table?.trim() || ''
    const id = body.id?.trim() || ''

    if (!ALLOWED_TABLES.has(table) || !id) {
      return NextResponse.json({ error: 'Valid table and id are required.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin.from(table).delete().eq('id', id)

    if (error) {
      console.error(`[DELETE /api/admin/cms] (${table}) Error:`, error)
      return NextResponse.json({ error: 'Failed to delete record.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[DELETE /api/admin/cms] Unexpected error:', err)
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
