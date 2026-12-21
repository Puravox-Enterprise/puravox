import { supabaseAdmin } from '@/lib/supabase-admin'
import { requireAdmin } from '@/lib/auth-server'
import UserManager from './UserManager'

export const metadata = {
  title: 'User Management',
}

export const revalidate = 0 // always fetch fresh data

export default async function UsersPage() {
  await requireAdmin('/admin/users')
  const { data: users, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching users:', error)
  }

  return <UserManager initialUsers={users || []} />
}
