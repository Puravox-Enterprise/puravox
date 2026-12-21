-- Puravox Enterprise: Multi-Channel Notifications & FCM Tokens Schema
-- Default-deny RLS: browser clients never query these tables directly;
-- all reads/writes go through authenticated Next.js API routes using supabaseAdmin.

-- 1. In-App Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_role  text NOT NULL CHECK (recipient_role IN ('admin', 'user')),
  recipient_email text,
  type            text NOT NULL,
  title           text NOT NULL,
  body            text NOT NULL,
  href            text,
  metadata        jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_read         boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_admin
  ON public.notifications (recipient_role, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_email
  ON public.notifications (recipient_email, is_read, created_at DESC);

-- 2. FCM Web Push Tokens Table (supports multiple devices per user)
CREATE TABLE IF NOT EXISTS public.fcm_tokens (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid text NOT NULL,
  email        text NOT NULL,
  role         text NOT NULL CHECK (role IN ('admin', 'user')),
  token        text NOT NULL UNIQUE,
  user_agent   text,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fcm_tokens_role
  ON public.fcm_tokens (role);

CREATE INDEX IF NOT EXISTS idx_fcm_tokens_email
  ON public.fcm_tokens (email);

-- 3. Strict Default-Deny Row-Level Security
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fcm_tokens ENABLE ROW LEVEL SECURITY;
