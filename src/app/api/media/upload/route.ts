import { NextResponse, type NextRequest } from 'next/server'
import crypto from 'crypto'
import { getServerSession } from '@/lib/auth-server'
import { supabaseAdmin } from '@/lib/supabase-admin'

const ALLOWED_MIME_TYPES = new Set([
  'image/webp',
  'image/png',
  'image/jpeg',
  'image/avif',
])

const ALLOWED_BUCKETS = new Set(['public-media', 'project-deliverables'])

const PUBLIC_MEDIA_MAX_BYTES = 5 * 1024 * 1024 // 5MB
const DELIVERABLE_MAX_BYTES = 15 * 1024 * 1024 // 15MB

function getExtensionForMime(mimeType: string): string {
  switch (mimeType) {
    case 'image/webp':
      return 'webp'
    case 'image/png':
      return 'png'
    case 'image/jpeg':
      return 'jpg'
    case 'image/avif':
      return 'avif'
    default:
      return 'bin'
  }
}

function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false

  if (mimeType === 'image/png') {
    // 89 50 4E 47 0D 0A 1A 0A
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    )
  }

  if (mimeType === 'image/jpeg') {
    // FF D8 FF
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }

  if (mimeType === 'image/webp') {
    // RIFF....WEBP
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    )
  }

  if (mimeType === 'image/avif') {
    // ....ftypavif or ....ftypavis
    const ftyp = buffer.subarray(4, 8).toString('ascii')
    const brand = buffer.subarray(8, 12).toString('ascii')
    return ftyp === 'ftyp' && (brand === 'avif' || brand === 'avis')
  }

  return false
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
    }
    if (session.role !== 'admin') {
      return NextResponse.json({ error: 'Admin privileges required.' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const bucket = String(formData.get('bucket') || 'public-media').trim()
    const entityType = String(formData.get('entityType') || '').trim()
    const entityId = String(formData.get('entityId') || '').trim()
    const altText = String(formData.get('altText') || '').trim().slice(0, 300)
    const widthRaw = formData.get('width')
    const heightRaw = formData.get('height')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required.' }, { status: 400 })
    }
    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: 'Invalid storage bucket.' }, { status: 400 })
    }
    if (!entityType || !entityId || entityType.length > 64 || entityId.length > 128) {
      return NextResponse.json(
        { error: 'Valid entityType and entityId are required.' },
        { status: 400 }
      )
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed: WebP, PNG, JPEG, AVIF.' },
        { status: 400 }
      )
    }

    const maxBytes =
      bucket === 'project-deliverables' ? DELIVERABLE_MAX_BYTES : PUBLIC_MEDIA_MAX_BYTES
    if (file.size <= 0 || file.size > maxBytes) {
      return NextResponse.json(
        { error: `File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))}MB.` },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    if (!matchesMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: 'File contents do not match declared image MIME type.' },
        { status: 400 }
      )
    }

    const safeEntityType = entityType.replace(/[^a-zA-Z0-9_-]/g, '_')
    const safeEntityId = entityId.replace(/[^a-zA-Z0-9_-]/g, '_')
    const ext = getExtensionForMime(file.type)
    const bucketPath = `${safeEntityType}/${safeEntityId}/${crypto.randomUUID()}.${ext}`

    const { error: uploadErr } = await supabaseAdmin.storage
      .from(bucket)
      .upload(bucketPath, buffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadErr) {
      console.error('[POST /api/media/upload] Storage upload error:', uploadErr)
      return NextResponse.json({ error: 'Failed to upload image to storage.' }, { status: 500 })
    }

    let publicUrl: string | null = null
    if (bucket === 'public-media') {
      const { data: urlData } = supabaseAdmin.storage.from(bucket).getPublicUrl(bucketPath)
      publicUrl = urlData.publicUrl
    }

    const width = widthRaw ? Number(widthRaw) : null
    const height = heightRaw ? Number(heightRaw) : null

    const { data: asset, error: dbErr } = await supabaseAdmin
      .from('media_assets')
      .insert([
        {
          bucket,
          bucket_path: bucketPath,
          public_url: publicUrl,
          mime_type: file.type,
          size_bytes: file.size,
          width: Number.isFinite(width) ? width : null,
          height: Number.isFinite(height) ? height : null,
          alt_text: altText,
          entity_type: entityType,
          entity_id: entityId,
          uploaded_by: session.uid,
        },
      ])
      .select()
      .single()

    if (dbErr) {
      console.error('[POST /api/media/upload] DB insert error:', dbErr)
      // Clean up orphaned file in storage
      await supabaseAdmin.storage.from(bucket).remove([bucketPath])
      return NextResponse.json({ error: 'Failed to persist image metadata.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true, asset }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/media/upload] Unexpected error:', err)
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
  }
}
