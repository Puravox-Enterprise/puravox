import { Suspense } from 'react'
import LoginForm from './_LoginForm'
import Image from 'next/image'
import logoImg from '@/assets/favicon.png'

export const metadata = { title: 'Sign In | Puravox' }

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginForm />
    </Suspense>
  )
}

function LoginSkeleton() {
  return (
    <div className="min-h-screen bg-adm-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <Image src={logoImg} alt="Puravox Logo" width={120} height={80} className="w-[120px] h-[80px] object-contain mb-3 mx-auto opacity-20" />
        <div className="bg-adm-surface border border-adm-border rounded-2xl p-8 animate-pulse mt-8">
          <div className="h-10 bg-adm-border rounded w-full mb-4" />
          <div className="h-10 bg-adm-border rounded w-full mb-8" />
          <div className="h-11 bg-adm-accent/20 rounded w-full" />
        </div>
      </div>
    </div>
  )
}
