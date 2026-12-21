import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import ServiceCard from '@/components/ServiceCard'
import LeadCaptureForm from '@/components/LeadCaptureForm'
import { getCaseStudies, getProducts } from '@/lib/catalog-data'

export const revalidate = 3600

export const metadata: Metadata = {
  title: {
    absolute: 'Puravox Enterprise - Software & AI Systems Engineering',
  },
  description:
    'Puravox Enterprise designs, builds, and deploys production Next.js 15 platforms, multi-tenant SaaS architectures, and custom AI systems.',
  keywords: [
    'Puravox Enterprise',
    'puravox.tech',
    'Next.js 15',
    'SaaS architecture',
    'AI systems',
    'custom web applications',
  ],
  openGraph: {
    title: 'Puravox Enterprise - Software & AI Systems Engineering',
    description:
      'Production-grade web applications, SaaS platforms, and custom AI systems engineered by Puravox Enterprise.',
    url: 'https://www.puravox.tech',
    siteName: 'Puravox Enterprise',
    images: [{ url: '/opengraph-image.png' }],
    locale: 'en_US',
    type: 'website',
  },
}

const SERVICES = [
  {
    title: 'Web Application Development',
    description:
      'From zero to production: we architect and ship full-stack Next.js 15 web applications tuned for speed, security, and maintainability.',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'SaaS Platform Architecture',
    description:
      'Multi-tenant infrastructure, subscription billing, role-based access, and client portals built on PostgreSQL Row-Level Security.',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
      </svg>
    ),
  },
  {
    title: 'AI Systems & Automation',
    description:
      'Agentic AI workflows, LLM orchestration, and B2B outreach automation engineered with deterministic validation guardrails.',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    title: 'API & Backend Systems',
    description:
      'RESTful APIs, webhook pipelines, and resilient relational schemas engineered for predictable throughput and clean observability.',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'UI/UX Design & Prototyping',
    description:
      'High-clarity interfaces designed for conversion and daily operational speed, shipped directly as typed React component systems.',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    ),
  },
  {
    title: 'DevOps & Cloud Infrastructure',
    description:
      'CI/CD pipelines, edge caching, and hardened security headers across Vercel, Supabase, and cloud infrastructure.',
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
      </svg>
    ),
  },
]

const CAPABILITIES = [
  { value: 'Next.js 15 Native', label: 'App Router, Server Actions, Edge Compute' },
  { value: 'AI-First Architecture', label: 'Agentic pipelines, LLM tooling & automation' },
  { value: 'Operator-Led Delivery', label: 'Direct founder execution with full IP transfer' },
]

export default async function HomePage() {
  const [caseStudies, products] = await Promise.all([getCaseStudies(), getProducts()])

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      {/* ══════════════════════════════════════════════════ */}
      {/* ARCHITECTURAL HERO                                */}
      {/* ══════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#F8FAFC]">
        <Image
          src="/images/hero-office.jpg"
          alt="Puravox Enterprise engineering studio office"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#F8FAFC]/95 via-[#F8FAFC]/80 to-[#F8FAFC]/20"
          aria-hidden
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 pt-36 pb-24">
          <div className="max-w-2xl">
            <h1 className="font-display font-semibold text-4xl sm:text-5xl xl:text-[56px] text-[#0F172A] tracking-tight leading-[1.08] mb-6">
              Enterprise software and AI systems built for production.
            </h1>

            <p className="font-body text-[#334155] text-lg leading-relaxed mb-9 max-w-xl">
              Registered Indian MSME engineering studio led by Founder &amp; CEO Mohammed Shafee V. We architect and ship high-throughput web platforms, SaaS backends, and custom AI automation without agency bloat.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/audit"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium font-body hover:bg-[#1D4ED8] transition-colors"
              >
                Book architecture audit
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                href="/work"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-slate-300 bg-white/90 backdrop-blur-sm text-[#0F172A] text-sm font-medium font-body hover:border-slate-400 hover:bg-white transition-colors"
              >
                View shipped work
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* CAPABILITIES BAR                                  */}
      {/* ══════════════════════════════════════════════════ */}
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {CAPABILITIES.map(({ value, label }) => (
            <div key={label} className="studio-card p-6 rounded-xl">
              <p className="font-display font-semibold text-xl lg:text-2xl text-[#0F172A] tracking-tight">
                {value}
              </p>
              <p className="mt-2 font-body text-sm text-[#475569]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* SERVICES GRID                                     */}
      {/* ══════════════════════════════════════════════════ */}
      <section className="py-20 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium text-[#2563EB] mb-2 font-body">
                What we build
              </p>
              <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
                End-to-end capability with zero hand-offs
              </h2>
            </div>
            <Link
              href="/services"
              className="shrink-0 text-sm font-medium text-[#2563EB] hover:underline font-body"
            >
              Full service breakdown &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((s, i) => (
              <ServiceCard key={s.title} index={i} {...s} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* DB-BACKED CASE STUDIES PREVIEW                    */}
      {/* ══════════════════════════════════════════════════ */}
      <section className="py-20 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium text-[#2563EB] mb-2 font-body">
                Client deployments
              </p>
              <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
                Production systems live in market
              </h2>
            </div>
            <Link
              href="/work"
              className="shrink-0 text-sm font-medium text-[#2563EB] hover:underline font-body"
            >
              Explore all work &rarr;
            </Link>
          </div>

          {caseStudies.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-display font-semibold text-base text-[#0F172A] mb-2">
                No case studies published yet
              </p>
              <p className="font-body text-sm text-[#475569] max-w-md mx-auto mb-5">
                Case studies published in the Puravox Admin CMS will appear here automatically.
              </p>
              <Link
                href="/audit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors"
              >
                Book architecture audit
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {caseStudies.slice(0, 3).map((study) => (
                <div
                  key={study.slug}
                  className="studio-card rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {study.cover_url && (
                      <div className="relative w-full h-44 bg-slate-100 border-b border-slate-200">
                        <Image
                          src={study.cover_url}
                          alt={study.cover_alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 400px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <p className="text-xs font-medium text-[#2563EB] font-body mb-1.5">
                        {study.client_name}
                      </p>
                      <h3 className="font-display font-semibold text-lg text-[#0F172A] mb-2.5 leading-snug">
                        <Link href={`/work/${study.slug}`} className="hover:text-[#2563EB] transition-colors">
                          {study.title}
                        </Link>
                      </h3>
                      <p className="font-body text-[#475569] text-sm leading-relaxed line-clamp-3">
                        {study.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <Link href={`/work/${study.slug}`} className="font-medium text-[#2563EB] hover:underline">
                      Architecture &rarr;
                    </Link>
                    {study.live_url && (
                      <a
                        href={study.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[#64748B] hover:text-[#0F172A]"
                      >
                        Live site &#8599;
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* DB-BACKED PROPRIETARY PRODUCTS & FOUNDER STRIP    */}
      {/* ══════════════════════════════════════════════════ */}
      <section className="py-20 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-16">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-medium text-[#2563EB] mb-2 font-body">
                  Proprietary software
                </p>
                <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
                  Products built in our studio
                </h2>
              </div>
              <Link
                href="/products"
                className="shrink-0 text-sm font-medium text-[#2563EB] hover:underline font-body"
              >
                View all products &rarr;
              </Link>
            </div>

            {products.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-10 text-center">
                <p className="font-display font-semibold text-base text-[#0F172A] mb-1">
                  No products published yet
                </p>
                <p className="font-body text-sm text-[#475569]">
                  Proprietary products added in the Admin CMS will display here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {products.slice(0, 2).map((product) => (
                  <div
                    key={product.slug}
                    className="studio-card rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {product.cover_url && (
                        <div className="relative w-full h-44 bg-slate-100 border-b border-slate-200">
                          <Image
                            src={product.cover_url}
                            alt={product.cover_alt}
                            fill
                            sizes="(max-width: 768px) 100vw, 600px"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="p-6">
                        <span className="inline-block text-xs font-medium text-[#2563EB] bg-[#F1F5F9] border border-slate-200 px-2.5 py-0.5 rounded mb-3">
                          {product.status}
                        </span>
                        <h3 className="font-display font-semibold text-xl text-[#0F172A] mb-2">{product.name}</h3>
                        <p className="font-body text-[#475569] text-sm leading-relaxed mb-4">
                          {product.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs bg-[#F8FAFC]">
                      {product.live_url ? (
                        <a
                          href={product.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#2563EB] hover:underline"
                        >
                          Launch {product.name} &#8599;
                        </a>
                      ) : (
                        <span className="font-mono text-[#64748B]">Private deployment</span>
                      )}
                      <Link href="/products" className="text-[#475569] hover:text-[#0F172A] font-medium">
                        Details &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Operator-Led Execution & Founder Card */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pt-12 border-t border-slate-200">
            <div>
              <p className="text-xs font-medium text-[#2563EB] mb-3 font-body">
                What is Puravox Enterprise?
              </p>
              <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#0F172A] tracking-tight mb-5">
                Direct technical accountability without agency layers
              </h2>
              <p className="font-body text-[#475569] text-base leading-relaxed mb-4">
                Puravox Enterprise (Puravox) is an Indian MSME software and AI systems engineering studio founded by{' '}
                <strong className="text-[#0F172A]">Mohammed Shafee V</strong> and operating from{' '}
                <strong className="text-[#0F172A]">Melvisharam, Ranipet District, Tamil Nadu, India</strong>.
              </p>
              <p className="font-body text-[#475569] text-base leading-relaxed mb-7">
                Puravox builds full-stack web applications, multi-tenant SaaS platforms, AI automation workflows, and relational backend architectures—shipping production systems with full IP ownership and a 30-day post-launch warranty.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/work"
                  className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors font-body"
                >
                  Shipped work
                </Link>
                <Link
                  href="/products"
                  className="px-5 py-2.5 rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#0F172A] text-sm font-medium hover:border-slate-300 hover:bg-white transition-colors font-body"
                >
                  Products
                </Link>
                <Link
                  href="/audit"
                  className="px-5 py-2.5 rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#0F172A] text-sm font-medium hover:border-slate-300 hover:bg-white transition-colors font-body"
                >
                  Book audit
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  title: 'Outcome-driven contracts',
                  desc: 'Every milestone is tied to a working deliverable, not open-ended hourly billing.',
                },
                {
                  title: 'Full IP transfer',
                  desc: 'Every line of code and infrastructure script belongs exclusively to you upon settlement.',
                },
                {
                  title: 'Zero-trust security',
                  desc: 'HttpOnly session auth, PostgreSQL RLS, and signed private deliverable URLs.',
                },
                {
                  title: '30-day warranty',
                  desc: 'Every engagement includes a 30-day post-launch support window at no extra charge.',
                },
              ].map(({ title, desc }) => (
                <div key={title} className="studio-card p-6 rounded-xl">
                  <div className="w-5 h-0.5 bg-[#2563EB] mb-4" aria-hidden />
                  <h3 className="font-display font-semibold text-[#0F172A] text-sm mb-2">{title}</h3>
                  <p className="font-body text-[#475569] text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* CONTACT / LEAD CAPTURE                           */}
      {/* ══════════════════════════════════════════════════ */}
      <section id="contact" className="py-20 scroll-mt-16 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-5 gap-16">
          <div className="lg:col-span-2">
            <p className="text-xs font-medium text-[#2563EB] mb-3 font-body">
              Get in touch
            </p>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#0F172A] tracking-tight mb-5">
              Scope your project
            </h2>
            <p className="font-body text-[#475569] text-base leading-relaxed mb-8">
              Describe what you need to build and Puravox Enterprise will respond within one business day with a preliminary scope and timeline estimate.
            </p>

            <div className="space-y-4">
              {[
                { label: 'Response time', value: 'Within 1 business day' },
                { label: 'Consultation', value: 'Free 15-minute architecture audit' },
                { label: 'Proposal', value: 'Delivered within 48 hours' },
                { label: 'Direct email', value: 'puravoxceo@gmail.com' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className="mt-0.5 w-5 h-5 rounded-full bg-[#F1F5F9] border border-slate-200 flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B] font-body">{label}</p>
                    <p className="text-sm font-medium text-[#0F172A] font-body">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3 studio-card rounded-xl p-8">
            <LeadCaptureForm />
          </div>
        </div>
      </section>
    </div>
  )
}
