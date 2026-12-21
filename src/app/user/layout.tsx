import UserLayoutClient from './_UserLayoutClient'
import { requireUser } from '@/lib/auth-server'

export const metadata = {
  title: {
    default: 'Puravox Client Portal',
    template: '%s | Portal',
  },
}

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireUser()
  return <UserLayoutClient>{children}</UserLayoutClient>
}
