import { createClient, type SupabaseClient } from '@supabase/supabase-js'

if (typeof window !== 'undefined') {
  throw new Error('supabase-admin.ts must only be imported on the server.')
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy-project.supabase.co'
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const fallbackAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy-key'

if (!serviceRoleKey && process.env.NODE_ENV !== 'test') {
  console.warn(
    '[supabase-admin] SUPABASE_SERVICE_ROLE_KEY is not set. Falling back to anon key; privileged writes may be blocked once strict RLS is enabled.'
  )
}

export const supabaseAdmin: SupabaseClient = createClient(
  supabaseUrl,
  serviceRoleKey || fallbackAnonKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)
