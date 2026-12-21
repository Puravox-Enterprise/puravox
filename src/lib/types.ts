/**
 * lib/types.ts
 *
 * Shared, serialisable TypeScript types used across Server Components,
 * Client Components, and API routes.
 *
 * These are plain-object equivalents of the Mongoose documents, safe
 * to pass across the server/client boundary.
 */

/* ─── Lead ───────────────────────────────────────────────────────── */

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Closed'

export type ServiceScope =
  | 'Web Application Development'
  | 'Mobile Application Development'
  | 'SaaS Platform Architecture'
  | 'API & Backend Systems'
  | 'UI/UX Design & Prototyping'
  | 'DevOps & Cloud Infrastructure'
  | 'Other'
  | ''

export interface LeadDTO {
  _id:       string
  name:      string
  email:     string
  company:   string
  scope:     ServiceScope
  message:   string
  status:    LeadStatus
  notes:     string
  createdAt: string    // ISO-8601 string (serialised from Date)
  updatedAt: string
}

/* ─── Project ────────────────────────────────────────────────────── */

export type ProjectPhase  = 'Discovery' | 'Architecture' | 'Development' | 'QA' | 'Deployed' | 'Closed'
export type ProjectHealth = 'On Track'  | 'At Risk'      | 'Delayed'

export interface MilestoneDTO {
  _id:         string
  title:       string
  dueDate:     string
  completedAt: string | null
}

export interface ProjectDTO {
  _id:         string
  projectId:   string
  client:      string
  clientEmail?: string
  title:       string
  scope:       ServiceScope
  phase:       ProjectPhase
  health:      ProjectHealth
  progress:    number
  startDate:   string
  dueDate:     string
  teamSize:    number
  valueUSD:    number
  notes:       string
  milestones:  MilestoneDTO[]
  leadId:      string | null
  createdAt:   string
  updatedAt:   string
}

export interface MediaAssetDTO {
  id:          string
  bucket:      'public-media' | 'project-deliverables'
  bucket_path: string
  public_url:  string | null
  mime_type:   string
  size_bytes:  number
  width:       number | null
  height:      number | null
  alt_text:    string
  entity_type: string
  entity_id:   string
  uploaded_by: string
  created_at:  string
}

/* ─── API responses ──────────────────────────────────────────────── */

export interface ApiError {
  error: string
}

export interface PaginatedResponse<T> {
  data:  T[]
  pagination: {
    page:       number
    limit:      number
    total:      number
    totalPages: number
  }
}

/* ─── Dashboard KPIs ─────────────────────────────────────────────── */

export interface DashboardKPIs {
  mrrUSD:          number
  activeProjects:  number
  newLeads30Days:  number
  pipelineValueUSD: number
  revenueGrowthPct: number
}
