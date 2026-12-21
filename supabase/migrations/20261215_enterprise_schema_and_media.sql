-- Puravox Enterprise: Schema Hardening, Deliverables & Media Assets Migration
-- Run in Supabase SQL Editor or via Supabase CLI migrations

-- 1. Ensure `projects.client_email` exists
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS client_email text;

CREATE INDEX IF NOT EXISTS idx_projects_client_email
  ON public.projects (client_email);

-- 2. Media Assets table (metadata for Supabase Storage binaries)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket       text NOT NULL CHECK (bucket IN ('public-media', 'project-deliverables')),
  bucket_path  text NOT NULL UNIQUE,
  public_url   text,
  mime_type    text NOT NULL,
  size_bytes   integer NOT NULL CHECK (size_bytes > 0),
  width        integer,
  height       integer,
  alt_text     text NOT NULL DEFAULT '',
  entity_type  text NOT NULL,
  entity_id    text NOT NULL,
  uploaded_by  text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_entity
  ON public.media_assets (entity_type, entity_id);

-- 3. Project Deliverables (links, Figma, Staging, or media_asset attachments)
CREATE TABLE IF NOT EXISTS public.project_deliverables (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      text NOT NULL,
  title           text NOT NULL,
  deliverable_type text NOT NULL DEFAULT 'link', -- 'link' | 'file' | 'figma' | 'staging'
  external_url    text,
  media_asset_id  uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  status          text NOT NULL DEFAULT 'Ready', -- 'Pending' | 'Ready' | 'Approved'
  created_by      text NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_deliverables_project
  ON public.project_deliverables (project_id);

-- 4. Milestone Approvals (client sign-off on project phases)
CREATE TABLE IF NOT EXISTS public.milestone_approvals (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   text NOT NULL,
  phase        text NOT NULL,
  status       text NOT NULL DEFAULT 'Pending', -- 'Pending' | 'Approved' | 'Changes Requested'
  client_email text NOT NULL,
  comment      text,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, phase)
);

CREATE INDEX IF NOT EXISTS idx_milestone_approvals_project
  ON public.milestone_approvals (project_id);

-- 5. Client Change Requests
CREATE TABLE IF NOT EXISTS public.change_requests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   text NOT NULL,
  client_email text NOT NULL,
  title        text NOT NULL,
  description  text NOT NULL,
  status       text NOT NULL DEFAULT 'Submitted', -- 'Submitted' | 'Under Review' | 'Approved' | 'Declined'
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_change_requests_project
  ON public.change_requests (project_id);

-- 6. Strict Row-Level Security (RLS)
-- Note: Server routes using SUPABASE_SERVICE_ROLE_KEY bypass RLS safely after
-- verifying Firebase Admin session cookies. Anon/browser access is locked down.
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestone_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_requests ENABLE ROW LEVEL SECURITY;

-- Public read only for public-media assets
DROP POLICY IF EXISTS "Public read public-media assets" ON public.media_assets;
CREATE POLICY "Public read public-media assets"
  ON public.media_assets
  FOR SELECT
  USING (bucket = 'public-media');

-- Storage buckets (safe idempotent creation)
INSERT INTO storage.buckets (id, name, public)
VALUES ('public-media', 'public-media', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('project-deliverables', 'project-deliverables', false)
ON CONFLICT (id) DO NOTHING;
