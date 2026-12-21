import type { Metadata } from 'next'
import { requireUser } from '@/lib/auth-server'
import SupportClient from './SupportClient'

export const metadata: Metadata = {
  title: 'Support & Change Requests',
}

export const dynamic = 'force-dynamic'

export default async function UserSupportPage() {
  await requireUser('/user/support')
  return <SupportClient />
}
