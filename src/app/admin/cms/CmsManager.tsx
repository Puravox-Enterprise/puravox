'use client'

import { useState } from 'react'
import Image from 'next/image'

type JoinedAsset = { public_url?: string | null; alt_text?: string | null } | null

interface TeamRow {
  id: string
  full_name: string
  role_title: string
  bio: string
  portfolio_url: string | null
  image_asset_id: string | null
  display_order: number
  is_active: boolean
  media_assets?: JoinedAsset
}

interface CaseRow {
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
  featured: boolean
  media_assets?: JoinedAsset
}

interface ProductRow {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  live_url: string | null
  status: string
  stack_tags: string[]
  cover_asset_id: string | null
  featured: boolean
  media_assets?: JoinedAsset
}

interface CmsManagerProps {
  initialTeam: TeamRow[]
  initialCases: CaseRow[]
  initialProducts: ProductRow[]
  initialFounderPhoto?: string | null
}

export default function CmsManager({
  initialTeam,
  initialCases,
  initialProducts,
  initialFounderPhoto = null,
}: CmsManagerProps) {
  const [tab, setTab] = useState<'team' | 'cases' | 'products'>('team')
  const [team, setTeam] = useState<TeamRow[]>(initialTeam)
  const [cases, setCases] = useState<CaseRow[]>(initialCases)
  const [products, setProducts] = useState<ProductRow[]>(initialProducts)
  const [founderPhotoUrl, setFounderPhotoUrl] = useState<string | null>(initialFounderPhoto)
  const [statusMsg, setStatusMsg] = useState('')
  const [uploading, setUploading] = useState(false)

  // Team Form State
  const [editTeamId, setEditTeamId] = useState<string | null>(null)
  const [tName, setTName] = useState('')
  const [tRole, setTRole] = useState('')
  const [tBio, setTBio] = useState('')
  const [tPortfolio, setTPortfolio] = useState('')
  const [tAssetId, setTAssetId] = useState<string | null>(null)
  const [tAssetUrl, setTAssetUrl] = useState<string | null>(null)

  // Case Study Form State
  const [editCaseId, setEditCaseId] = useState<string | null>(null)
  const [cSlug, setCSlug] = useState('')
  const [cTitle, setCTitle] = useState('')
  const [cClient, setCClient] = useState('')
  const [cUrl, setCUrl] = useState('')
  const [cSummary, setCSummary] = useState('')
  const [cChallenge, setCChallenge] = useState('')
  const [cArch, setCArch] = useState('')
  const [cHighlights, setCHighlights] = useState('')
  const [cAssetId, setCAssetId] = useState<string | null>(null)
  const [cAssetUrl, setCAssetUrl] = useState<string | null>(null)

  // Product Form State
  const [editProdId, setEditProdId] = useState<string | null>(null)
  const [pSlug, setPSlug] = useState('')
  const [pName, setPName] = useState('')
  const [pTagline, setPTagline] = useState('')
  const [pDesc, setPDesc] = useState('')
  const [pUrl, setPUrl] = useState('')
  const [pStatus, setPStatus] = useState('Live')
  const [pTags, setPTags] = useState('')
  const [pAssetId, setPAssetId] = useState<string | null>(null)
  const [pAssetUrl, setPAssetUrl] = useState<string | null>(null)

  const uploadPublicMedia = async (
    file: File,
    entityType: 'founder' | 'team_member' | 'case_study' | 'product',
    entityId: string,
    onDone: (id: string, url: string) => void
  ) => {
    setUploading(true)
    setStatusMsg('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('bucket', 'public-media')
      fd.append('entityType', entityType)
      fd.append('entityId', entityId || 'general')
      fd.append('altText', `${entityId || entityType} — Puravox Enterprise`)

      const res = await fetch('/api/media/upload', { method: 'POST', body: fd })
      const body = (await res.json().catch(() => ({}))) as {
        asset?: { id: string; public_url: string | null }
        error?: string
      }

      if (!res.ok || !body.asset?.id || !body.asset.public_url) {
        setStatusMsg(body.error || 'Image upload failed.')
        return
      }
      onDone(body.asset.id, body.asset.public_url)
      setStatusMsg('Image uploaded to public-media.')
    } finally {
      setUploading(false)
    }
  }

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatusMsg('')
    const isEdit = Boolean(editTeamId)
    const res = await fetch('/api/admin/cms', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table: 'team_members',
        id: editTeamId || undefined,
        payload: {
          full_name: tName.trim(),
          role_title: tRole.trim(),
          bio: tBio.trim(),
          portfolio_url: tPortfolio.trim() || null,
          image_asset_id: tAssetId,
          display_order: isEdit ? undefined : team.length,
          is_active: true,
        },
      }),
    })
    const body = (await res.json().catch(() => ({}))) as { item?: TeamRow; error?: string }
    if (!res.ok || !body.item) {
      setStatusMsg(body.error || 'Failed to save team member.')
      return
    }
    if (isEdit) {
      setTeam((prev) => prev.map((m) => (m.id === body.item!.id ? body.item! : m)))
    } else {
      setTeam((prev) => [...prev, body.item!])
    }
    setEditTeamId(null)
    setTName('')
    setTRole('')
    setTBio('')
    setTPortfolio('')
    setTAssetId(null)
    setTAssetUrl(null)
    setStatusMsg(isEdit ? 'Team member updated.' : 'Team member saved.')
  }

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatusMsg('')
    const isEdit = Boolean(editCaseId)
    const res = await fetch('/api/admin/cms', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table: 'case_studies',
        id: editCaseId || undefined,
        payload: {
          slug: cSlug.trim().toLowerCase(),
          title: cTitle.trim(),
          client_name: cClient.trim(),
          live_url: cUrl.trim() || null,
          summary: cSummary.trim(),
          challenge: cChallenge.trim(),
          architecture: cArch.trim(),
          highlights: cHighlights
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          cover_asset_id: cAssetId,
          featured: true,
        },
      }),
    })
    const body = (await res.json().catch(() => ({}))) as { item?: CaseRow; error?: string }
    if (!res.ok || !body.item) {
      setStatusMsg(body.error || 'Failed to save case study.')
      return
    }
    if (isEdit) {
      setCases((prev) => prev.map((c) => (c.id === body.item!.id ? body.item! : c)))
    } else {
      setCases((prev) => [body.item!, ...prev])
    }
    setEditCaseId(null)
    setCSlug('')
    setCTitle('')
    setCClient('')
    setCUrl('')
    setCSummary('')
    setCChallenge('')
    setCArch('')
    setCHighlights('')
    setCAssetId(null)
    setCAssetUrl(null)
    setStatusMsg(isEdit ? 'Case study updated.' : 'Case study saved.')
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatusMsg('')
    const isEdit = Boolean(editProdId)
    const res = await fetch('/api/admin/cms', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table: 'products',
        id: editProdId || undefined,
        payload: {
          slug: pSlug.trim().toLowerCase(),
          name: pName.trim(),
          tagline: pTagline.trim(),
          description: pDesc.trim(),
          live_url: pUrl.trim() || null,
          status: pStatus.trim() || 'Live',
          stack_tags: pTags
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          cover_asset_id: pAssetId,
          featured: true,
        },
      }),
    })
    const body = (await res.json().catch(() => ({}))) as { item?: ProductRow; error?: string }
    if (!res.ok || !body.item) {
      setStatusMsg(body.error || 'Failed to save product.')
      return
    }
    if (isEdit) {
      setProducts((prev) => prev.map((p) => (p.id === body.item!.id ? body.item! : p)))
    } else {
      setProducts((prev) => [body.item!, ...prev])
    }
    setEditProdId(null)
    setPSlug('')
    setPName('')
    setPTagline('')
    setPDesc('')
    setPUrl('')
    setPStatus('Live')
    setPTags('')
    setPAssetId(null)
    setPAssetUrl(null)
    setStatusMsg(isEdit ? 'Product updated.' : 'Product saved.')
  }

  const handleDelete = async (table: 'team_members' | 'case_studies' | 'products', id: string) => {
    if (!confirm('Delete this CMS item?')) return
    const res = await fetch('/api/admin/cms', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table, id }),
    })
    if (!res.ok) return
    if (table === 'team_members') setTeam((prev) => prev.filter((i) => i.id !== id))
    if (table === 'case_studies') setCases((prev) => prev.filter((i) => i.id !== id))
    if (table === 'products') setProducts((prev) => prev.filter((i) => i.id !== id))
  }

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-adm-text">CMS &amp; Catalog</h1>
          <p className="text-sm text-adm-muted font-body mt-0.5">
            Manage real team roles, case studies, proprietary products, and uploaded media assets.
          </p>
        </div>
        {statusMsg && (
          <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-adm-accent/15 border border-adm-accent/30 text-adm-accent">
            {statusMsg}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-adm-border pb-3">
        {[
          { key: 'team', label: `Team & Roles (${team.length})` },
          { key: 'cases', label: `Case Studies (${cases.length})` },
          { key: 'products', label: `Products (${products.length})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as 'team' | 'cases' | 'products')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold font-body transition-colors ${
              tab === item.key
                ? 'bg-adm-accent text-white'
                : 'bg-adm-surface border border-adm-border text-adm-muted hover:text-adm-text'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TEAM TAB */}
      {tab === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleCreateTeam}
            className="bg-adm-card border border-adm-border rounded-xl p-6 space-y-4 font-body text-sm"
          >
            <h2 className="font-display font-bold text-base text-adm-text">Add Team Member / Role</h2>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="text"
              required
              placeholder="Role Title (e.g. Systems Engineer)"
              value={tRole}
              onChange={(e) => setTRole(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="url"
              placeholder="Portfolio / GitHub URL (optional)"
              value={tPortfolio}
              onChange={(e) => setTPortfolio(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <textarea
              rows={3}
              placeholder="Short factual bio"
              value={tBio}
              onChange={(e) => setTBio(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <div className="space-y-2">
              <label className="inline-block px-3 py-1.5 rounded-md bg-white/5 border border-adm-border text-xs font-semibold text-adm-text cursor-pointer">
                {uploading ? 'Uploading...' : 'Upload Portrait Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) {
                      void uploadPublicMedia(f, 'team_member', tName || 'member', (id, url) => {
                        setTAssetId(id)
                        setTAssetUrl(url)
                      })
                    }
                  }}
                  className="hidden"
                />
              </label>
              {tAssetUrl && <p className="text-[11px] text-adm-green">Portrait attached.</p>}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-adm-accent text-white font-semibold text-xs hover:bg-adm-accent/90"
            >
              Save Team Member
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {/* Founder Photo Upload Card */}
            <div className="bg-adm-card border border-adm-border rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {founderPhotoUrl ? (
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-adm-border shrink-0">
                    <Image
                      src={founderPhotoUrl}
                      alt="Mohammed Shafee V"
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-xl border border-adm-border bg-adm-surface text-adm-accent flex items-center justify-center font-display font-bold text-base shrink-0">
                    MS
                  </div>
                )}
                <div>
                  <p className="font-display font-bold text-adm-text text-sm">
                    Founder Portrait &mdash; Mohammed Shafee V
                  </p>
                  <p className="text-xs text-adm-muted mt-0.5">
                    Displayed on the Founder &amp; CEO card on /about.
                  </p>
                </div>
              </div>
              <label className="px-3.5 py-2 rounded-lg bg-adm-accent text-white text-xs font-semibold cursor-pointer hover:bg-adm-accent/90 transition-colors">
                {uploading ? 'Uploading...' : founderPhotoUrl ? 'Update Founder Photo' : 'Upload Founder Photo'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) {
                      void uploadPublicMedia(f, 'founder', 'mohammed-shafee-v', (_id, url) => {
                        setFounderPhotoUrl(url)
                      })
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>

            {team.length === 0 ? (
              <div className="bg-adm-card border border-adm-border rounded-xl p-10 text-center text-sm text-adm-muted">
                No additional team members added yet. Founder profile (Mohammed Shafee V) is displayed on /about.
              </div>
            ) : (
              team.map((m) => (
                <div
                  key={m.id}
                  className="bg-adm-card border border-adm-border rounded-xl p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {m.media_assets?.public_url && (
                      <div className="relative w-12 h-12 rounded-full overflow-hidden border border-adm-border shrink-0">
                        <Image
                          src={m.media_assets.public_url}
                          alt={m.full_name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-display font-bold text-adm-text text-sm">{m.full_name}</p>
                      <p className="text-xs text-adm-accent">{m.role_title}</p>
                      {m.bio && <p className="text-xs text-adm-muted mt-1 line-clamp-2">{m.bio}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditTeamId(m.id)
                        setTName(m.full_name)
                        setTRole(m.role_title)
                        setTBio(m.bio)
                        setTPortfolio(m.portfolio_url || '')
                        setTAssetId(m.image_asset_id)
                        setTAssetUrl(m.media_assets?.public_url || null)
                      }}
                      className="text-xs text-adm-accent hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete('team_members', m.id)}
                      className="text-xs text-adm-red hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* CASE STUDIES TAB */}
      {tab === 'cases' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleCreateCase}
            className="bg-adm-card border border-adm-border rounded-xl p-6 space-y-3 font-body text-sm"
          >
            <h2 className="font-display font-bold text-base text-adm-text">Add / Override Case Study</h2>
            <input
              type="text"
              required
              placeholder="Slug (e.g. kk-jewellery)"
              value={cSlug}
              onChange={(e) => setCSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="text"
              required
              placeholder="Title"
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="text"
              required
              placeholder="Client Name"
              value={cClient}
              onChange={(e) => setCClient(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="url"
              placeholder="Live URL (https://...)"
              value={cUrl}
              onChange={(e) => setCUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <textarea
              rows={2}
              placeholder="Summary"
              value={cSummary}
              onChange={(e) => setCSummary(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <textarea
              rows={2}
              placeholder="Engineering Challenge"
              value={cChallenge}
              onChange={(e) => setCChallenge(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <textarea
              rows={2}
              placeholder="Architecture Solution"
              value={cArch}
              onChange={(e) => setCArch(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <textarea
              rows={2}
              placeholder="Highlights (one per line)"
              value={cHighlights}
              onChange={(e) => setCHighlights(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <div>
              <label className="inline-block px-3 py-1.5 rounded-md bg-white/5 border border-adm-border text-xs font-semibold text-adm-text cursor-pointer">
                {uploading ? 'Uploading...' : 'Upload Cover Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) {
                      void uploadPublicMedia(f, 'case_study', cSlug || 'case', (id, url) => {
                        setCAssetId(id)
                        setCAssetUrl(url)
                      })
                    }
                  }}
                  className="hidden"
                />
              </label>
              {cAssetUrl && <p className="text-[11px] text-adm-green mt-1">Cover attached.</p>}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-adm-accent text-white font-semibold text-xs hover:bg-adm-accent/90"
            >
              Save Case Study
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {cases.length === 0 ? (
              <div className="bg-adm-card border border-adm-border rounded-xl p-10 text-center text-sm text-adm-muted">
                No custom DB case studies yet. Verified baseline case studies (KK Jewellery, ARM Taxi, Srinidhi Tours &amp; Travels) are live on /work.
              </div>
            ) : (
              cases.map((c) => (
                <div
                  key={c.id}
                  className="bg-adm-card border border-adm-border rounded-xl p-5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-adm-accent">{c.slug}</p>
                    <p className="font-display font-bold text-adm-text text-sm">{c.title}</p>
                    <p className="text-xs text-adm-muted mt-0.5">{c.client_name}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditCaseId(c.id)
                        setCSlug(c.slug)
                        setCTitle(c.title)
                        setCClient(c.client_name)
                        setCUrl(c.live_url || '')
                        setCSummary(c.summary)
                        setCChallenge(c.challenge)
                        setCArch(c.architecture)
                        setCHighlights((c.highlights || []).join('\n'))
                        setCAssetId(c.cover_asset_id)
                        setCAssetUrl(c.media_assets?.public_url || null)
                      }}
                      className="text-xs text-adm-accent hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete('case_studies', c.id)}
                      className="text-xs text-adm-red hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleCreateProduct}
            className="bg-adm-card border border-adm-border rounded-xl p-6 space-y-3 font-body text-sm"
          >
            <h2 className="font-display font-bold text-base text-adm-text">Add / Override Product</h2>
            <input
              type="text"
              required
              placeholder="Slug (e.g. zufex-ai)"
              value={pSlug}
              onChange={(e) => setPSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="text"
              required
              placeholder="Product Name"
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="text"
              placeholder="Tagline"
              value={pTagline}
              onChange={(e) => setPTagline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <textarea
              rows={3}
              placeholder="Description"
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="url"
              placeholder="Live URL (https://...)"
              value={pUrl}
              onChange={(e) => setPUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="text"
              placeholder="Status (e.g. Live, Beta, Internal / B2B)"
              value={pStatus}
              onChange={(e) => setPStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <input
              type="text"
              placeholder="Stack tags (comma-separated)"
              value={pTags}
              onChange={(e) => setPTags(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-surface text-adm-text"
            />
            <div>
              <label className="inline-block px-3 py-1.5 rounded-md bg-white/5 border border-adm-border text-xs font-semibold text-adm-text cursor-pointer">
                {uploading ? 'Uploading...' : 'Upload Product Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) {
                      void uploadPublicMedia(f, 'product', pSlug || 'product', (id, url) => {
                        setPAssetId(id)
                        setPAssetUrl(url)
                      })
                    }
                  }}
                  className="hidden"
                />
              </label>
              {pAssetUrl && <p className="text-[11px] text-adm-green mt-1">Cover attached.</p>}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-adm-accent text-white font-semibold text-xs hover:bg-adm-accent/90"
            >
              Save Product
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {products.length === 0 ? (
              <div className="bg-adm-card border border-adm-border rounded-xl p-10 text-center text-sm text-adm-muted">
                No custom DB products yet. Verified baseline products (Zufex AI, WhatsApp Outreach Automation) are live on /products.
              </div>
            ) : (
              products.map((p) => (
                <div
                  key={p.id}
                  className="bg-adm-card border border-adm-border rounded-xl p-5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-adm-accent">{p.status}</p>
                    <p className="font-display font-bold text-adm-text text-sm">{p.name}</p>
                    <p className="text-xs text-adm-muted mt-0.5">{p.tagline}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditProdId(p.id)
                        setPSlug(p.slug)
                        setPName(p.name)
                        setPTagline(p.tagline)
                        setPDesc(p.description)
                        setPUrl(p.live_url || '')
                        setPStatus(p.status)
                        setPTags((p.stack_tags || []).join(', '))
                        setPAssetId(p.cover_asset_id)
                        setPAssetUrl(p.media_assets?.public_url || null)
                      }}
                      className="text-xs text-adm-accent hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete('products', p.id)}
                      className="text-xs text-adm-red hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
