-- Add priority column and align status default on change_requests
ALTER TABLE public.change_requests
  ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'Normal';

ALTER TABLE public.change_requests
  ALTER COLUMN status SET DEFAULT 'Open';
