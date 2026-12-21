import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, Inter } from 'next/font/google'
import { GlobalJsonLd } from '@/components/JsonLd'
import './globals.css'

/* ─── Font Definitions ───────────────────────────────────────────── */
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

/* ─── Site Viewport ──────────────────────────────────────────────── */
export const viewport: Viewport = {
  themeColor: '#F8FAFC',
  width: 'device-width',
  initialScale: 1,
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.puravox.tech'

/* ─── Site Metadata ──────────────────────────────────────────────── */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Puravox Enterprise - Software that grows your Business',
    template: '%s | Puravox Enterprise',
  },
  description:
    'Puravox Enterprise (Puravox) is an Indian MSME software and AI systems engineering studio in Melvisharam, Tamil Nadu, building Next.js platforms, multi-tenant SaaS, and AI automation.',
  keywords: [
    'Puravox',
    'Puravox Enterprise',
    'puravox.tech',
    'Mohammed Shafee V',
    'Melvisharam',
    'custom software engineering',
    'Next.js 15 architecture',
    'SaaS platform development',
    'AI agentic workflows',
    'full-stack engineering',
  ],
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icon-192x192.png', type: 'image/png', sizes: '192x192' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' },
    ],
  },
  openGraph: {
    type: 'website',
    siteName: 'Puravox Enterprise',
    title: 'Puravox Enterprise - Software & AI Systems Engineering',
    description:
      'Production-grade web applications, SaaS platforms, and AI engineering built by Puravox Enterprise.',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Puravox Enterprise - Software & AI Systems Engineering',
    description:
      'Production-grade web applications, SaaS platforms, and AI engineering built by Puravox Enterprise.',
  },
  verification: {
    google: 'rwFECY9P5jxCGd--eFax1is67DDJbqTSpG2izxWh5O0',
  },
  robots: {
    index: true,
    follow: true,
  },
}

/* ─── Root Layout ────────────────────────────────────────────────── */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="font-body bg-[#F8FAFC] text-[#0F172A] antialiased">
        <GlobalJsonLd />
        {children}
      </body>
    </html>
  )
}
