-- Puravox Enterprise: Complete Idempotent Schema & Storage Sync
-- Ensures all base tables, columns, indexes, RLS, and storage policies exist.

-- 1. Users table
CREATE TABLE IF NOT EXISTS public.users (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid text NOT NULL UNIQUE,
  email        text NOT NULL,
  role         text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS firebase_uid text,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'user',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_users_firebase_uid
  ON public.users (firebase_uid);

-- 2. Leads table
CREATE TABLE IF NOT EXISTS public.leads (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  email      text NOT NULL,
  phone      text NOT NULL DEFAULT '',
  company    text NOT NULL DEFAULT '',
  scope      text NOT NULL DEFAULT 'Web Application Development',
  budget     text NOT NULL DEFAULT '',
  message    text NOT NULL DEFAULT '',
  status     text NOT NULL DEFAULT 'New',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS company text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS scope text NOT NULL DEFAULT 'Web Application Development',
  ADD COLUMN IF NOT EXISTS budget text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS message text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'New',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_leads_email
  ON public.leads (email);

-- 3. Projects table
CREATE TABLE IF NOT EXISTS public.projects (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   text NOT NULL UNIQUE,
  client       text NOT NULL,
  client_email text,
  title        text NOT NULL,
  scope        text NOT NULL DEFAULT 'Web Application Development',
  phase        text NOT NULL DEFAULT 'Discovery',
  progress     integer NOT NULL DEFAULT 0,
  due_date     text NOT NULL DEFAULT '',
  team_size    integer NOT NULL DEFAULT 1,
  health       text NOT NULL DEFAULT 'On Track',
  value_inr    numeric NOT NULL DEFAULT 0,
  notes        text NOT NULL DEFAULT '',
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS client_email text,
  ADD COLUMN IF NOT EXISTS scope text NOT NULL DEFAULT 'Web Application Development',
  ADD COLUMN IF NOT EXISTS phase text NOT NULL DEFAULT 'Discovery',
  ADD COLUMN IF NOT EXISTS progress integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS due_date text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS team_size integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS health text NOT NULL DEFAULT 'On Track',
  ADD COLUMN IF NOT EXISTS value_inr numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS notes text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_projects_client_email
  ON public.projects (client_email);

-- 4. Ensure change_requests priority & updated_at compatibility
ALTER TABLE public.change_requests
  ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'Normal';

-- 5. Ensure RLS is enabled on all application tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestone_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 6. Storage public-read policy for public-media bucket
DROP POLICY IF EXISTS "Public read public-media objects" ON storage.objects;
CREATE POLICY "Public read public-media objects"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'public-media');
