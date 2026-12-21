-- Puravox Enterprise: Change Requests Admin Response & Status Sync
ALTER TABLE public.change_requests
  ADD COLUMN IF NOT EXISTS admin_response text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.change_requests
  ALTER COLUMN status SET DEFAULT 'Pending';

CREATE INDEX IF NOT EXISTS idx_change_requests_status
  ON public.change_requests (status, created_at DESC);
