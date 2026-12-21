import AdminLayoutClient from '@/components/admin/AdminLayoutClient'
import { requireAdmin } from '@/lib/auth-server'

export const metadata = {
  title: {
    default: 'Puravox Operations Console',
    template: '%s | Console',
  },
  robots: { index: false, follow: false },
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAdmin()
  return <AdminLayoutClient>{children}</AdminLayoutClient>
}
