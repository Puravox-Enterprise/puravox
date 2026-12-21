import type { Metadata } from 'next'
import DashboardClient from './DashboardClient'

export const metadata: Metadata = { 
  title: 'Dashboard | Puravox Client Portal',
  description: 'View your project progress and updates.'
}

export default function UserDashboardPage() {
  return <DashboardClient />
}
