-- Puravox Enterprise: CMS Tables for Team Members, Case Studies, and Products

-- 1. Team Members (Admin-managed)
CREATE TABLE IF NOT EXISTS public.team_members (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name      text NOT NULL,
  role_title     text NOT NULL,
  bio            text NOT NULL DEFAULT '',
  portfolio_url  text,
  image_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  display_order  integer NOT NULL DEFAULT 0,
  is_active      boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_team_members_order
  ON public.team_members (is_active, display_order);

-- 2. Case Studies (Work Showcase)
CREATE TABLE IF NOT EXISTS public.case_studies (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug           text NOT NULL UNIQUE,
  title          text NOT NULL,
  client_name    text NOT NULL,
  live_url       text,
  summary        text NOT NULL DEFAULT '',
  challenge      text NOT NULL DEFAULT '',
  architecture   text NOT NULL DEFAULT '',
  highlights     text[] NOT NULL DEFAULT '{}',
  cover_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  featured       boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_case_studies_slug
  ON public.case_studies (slug);

-- 3. Products (Proprietary Software)
CREATE TABLE IF NOT EXISTS public.products (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug           text NOT NULL UNIQUE,
  name           text NOT NULL,
  tagline        text NOT NULL DEFAULT '',
  description    text NOT NULL DEFAULT '',
  live_url       text,
  status         text NOT NULL DEFAULT 'Production',
  stack_tags     text[] NOT NULL DEFAULT '{}',
  cover_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  featured       boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_slug
  ON public.products (slug);

-- 4. Enable Row-Level Security
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active team members" ON public.team_members;
CREATE POLICY "Public read active team members"
  ON public.team_members FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "Public read case studies" ON public.case_studies;
CREATE POLICY "Public read case studies"
  ON public.case_studies FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products"
  ON public.products FOR SELECT
  USING (true);
