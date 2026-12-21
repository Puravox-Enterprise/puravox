import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getFounderPhoto, getTeamMembers } from '@/lib/catalog-data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Puravox Enterprise is an operator-led software and AI engineering lab founded by Mohammed Shafee V, operating at puravox.tech.',
  keywords: [
    'Puravox Enterprise',
    'Mohammed Shafee V',
    'puravox.tech',
    'Indian MSME software company',
    'enterprise systems architecture',
  ],
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About | Puravox Enterprise',
    description:
      'Puravox Enterprise is an operator-led software and AI engineering lab founded by Mohammed Shafee V in Melvisharam, Tamil Nadu, India.',
    url: 'https://www.puravox.tech/about',
    siteName: 'Puravox Enterprise',
    images: [{ url: '/opengraph-image.png' }],
    locale: 'en_US',
    type: 'website',
  },
}

const PRINCIPLES = [
  {
    title: 'Clarity before complexity',
    description:
      'We invest rigorous time understanding system constraints before writing production code. The right schema and system contracts at inception eliminate months of painful database refactoring down the road.',
  },
  {
    title: 'Ownership over delivery',
    description:
      'Shipping a pull request is table stakes. We take complete ownership of runtime behavior in production, edge caching performance under load, and long-term maintainability over multi-year lifecycles.',
  },
  {
    title: 'Radical transparency',
    description:
      'Client portal milestone tracking, open staging environments, and explicit change-order workflows. You always know exactly where your project stands.',
  },
  {
    title: 'Architected for scale',
    description:
      'Every system we deploy is architected with clean database indexing, connection pooling, and edge caching so it scales cleanly under real commercial workloads.',
  },
]

const MILESTONES = [
  {
    year: '2024: Freelance Systems Engineering',
    event:
      'Initiated full-stack freelance operations, architecting and shipping custom web applications, real-time databases, and automated client billing workflows for regional businesses.',
  },
  {
    year: '2025: Commercial Retail & Mobility Platforms',
    event:
      'Engineered and deployed production web platforms for regional commercial operators, establishing an operational track record for reliability and fast execution.',
  },
  {
    year: '2026: Puravox Enterprise Incorporation',
    event:
      'Officially incorporated as a federally registered MSME entity in India (Puravox Enterprise), expanding into Next.js 15 enterprise platforms, AI systems, and B2B automation.',
  },
]

const OPERATIONAL_STANDARDS = [
  {
    standard: 'Zero Bloat & Direct Founder Engagement',
    detail:
      'You work directly with Founder & CEO Mohammed Shafee V. Every architecture diagram, schema migration, and deployment pipeline is handled with direct technical accountability.',
  },
  {
    standard: 'Zero-Trust Security & Row-Level Isolation',
    detail:
      'We employ defense-in-depth security standards across every release: PostgreSQL Row-Level Security (RLS), HttpOnly session verification, and signed private deliverable URLs.',
  },
  {
    standard: 'Deterministic Milestone Acceptance',
    detail:
      'Contracts are tied directly to verifiable functional milestones with explicit client sign-off inside the Puravox Client Portal.',
  },
  {
    standard: 'Complete Intellectual Property Transfer',
    detail:
      'Upon milestone settlement, 100% of authored source code, database migration scripts, and architecture runbooks belong exclusively to your organisation.',
  },
]

export default async function AboutPage() {
  const [teamMembers, founderPhoto] = await Promise.all([getTeamMembers(), getFounderPhoto()])

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      {/* HERO */}
      <section className="pt-32 pb-20 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-5 font-body">
            Engineering Identity &bull; puravox.tech
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end">
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-[#0F172A] tracking-tight leading-none">
              The difference between an idea and an enterprise is execution.
            </h1>
            <div>
              <p className="font-body text-[#475569] text-lg leading-relaxed mb-6">
                Puravox Enterprise was founded on a clear premise: software fails when bloated agency layers separate business operators from the engineers building their systems.
              </p>
              <p className="font-body text-[#475569] text-base leading-relaxed">
                Operating from Melvisharam, Ranipet District, Tamil Nadu, India as a registered Indian MSME entity, Puravox partners with founders and businesses to ship Next.js 15 web platforms, multi-tenant SaaS products, and AI automation systems.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT IS PURAVOX ENTERPRISE */}
      <section className="py-16 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="studio-card rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-medium text-[#2563EB] font-body">
                Entity overview
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A] tracking-tight">
                What is Puravox Enterprise?
              </h2>
              <p className="font-body text-[#475569] text-sm sm:text-base leading-relaxed">
                <strong className="text-[#0F172A]">Puravox Enterprise</strong> (also known as <strong className="text-[#0F172A]">Puravox</strong>) is an Indian MSME software engineering and AI automation studio founded by <strong className="text-[#0F172A]">Mohammed Shafee V</strong> and headquartered in <strong className="text-[#0F172A]">Melvisharam, Ranipet District, Tamil Nadu, India</strong>. Puravox specializes in full-stack Next.js web engineering, multi-tenant SaaS platforms, AI automation, and PostgreSQL backend architecture.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/work"
                  className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors"
                >
                  Explore shipped work
                </Link>
                <Link
                  href="/products"
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold hover:border-slate-300 transition-colors"
                >
                  Proprietary products
                </Link>
                <Link
                  href="/audit"
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold hover:border-slate-300 transition-colors"
                >
                  Request architecture audit
                </Link>
              </div>
            </div>
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 text-xs font-body space-y-2.5">
              <div>
                <p className="text-[#64748B]">Legal Entity</p>
                <p className="font-semibold text-[#0F172A]">Puravox Enterprise (Indian MSME)</p>
              </div>
              <div>
                <p className="text-[#64748B]">Founder &amp; CEO</p>
                <p className="font-semibold text-[#0F172A]">Mohammed Shafee V</p>
              </div>
              <div>
                <p className="text-[#64748B]">Location</p>
                <p className="font-semibold text-[#0F172A]">Melvisharam, Tamil Nadu 632509, India</p>
              </div>
              <div>
                <p className="text-[#64748B]">Contact</p>
                <p className="font-semibold text-[#0F172A]">puravoxceo@gmail.com &bull; +91 79049 89997</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LEADERSHIP & DB-BACKED TEAM */}
      <section className="py-24 bg-[#F1F5F9] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0D9488] mb-4 font-body">
              Leadership &amp; Engineering
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
              Operator-led from architecture to deployment.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Verified Founder Card */}
            <div className="studio-card rounded-2xl p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 mb-5">
                  {founderPhoto ? (
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-sm">
                      <Image
                        src={founderPhoto.url}
                        alt="Mohammed Shafee V"
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      aria-label="Mohammed Shafee V"
                      className="w-16 h-16 rounded-2xl border border-blue-200 bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center font-display font-bold text-lg shrink-0"
                    >
                      MS
                    </div>
                  )}
                  <div>
                    <span className="inline-block text-[11px] font-mono uppercase tracking-wider text-[#2563EB] font-semibold mb-1">
                      Founder &amp; CEO
                    </span>
                    <h3 className="font-display font-bold text-2xl text-[#0F172A] leading-tight">
                      Mohammed Shafee V
                    </h3>
                  </div>
                </div>
                <p className="font-body text-[#475569] text-sm leading-relaxed mb-6">
                  Full-stack systems architect leading Puravox Enterprise across Next.js 15 platforms, Supabase/PostgreSQL architecture, and production AI workflows.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-body">
                <a
                  href="https://shafee-portfolio.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Portfolio &#8599;
                </a>
                <a
                  href="https://github.com/Puravox-Enterprise"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#475569] hover:text-[#0F172A] font-medium"
                >
                  GitHub Org &#8599;
                </a>
              </div>
            </div>

            {/* Dynamic Admin-Managed Team Members */}
            {teamMembers.length === 0 ? (
              <div className="md:col-span-1 lg:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 flex flex-col justify-center">
                <p className="font-display font-semibold text-base text-[#0F172A] mb-1">
                  No additional team members added yet
                </p>
                <p className="font-body text-sm text-[#475569]">
                  Team roles and contributor profiles created in the Admin CMS will appear here automatically.
                </p>
              </div>
            ) : (
              teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="studio-card rounded-2xl p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-4 mb-4">
                      {member.image_url && (
                        <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200 shrink-0">
                          <Image
                            src={member.image_url}
                            alt={member.image_alt}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <span className="inline-block text-[11px] font-mono uppercase tracking-wider text-[#2563EB] font-semibold">
                          {member.role_title}
                        </span>
                        <h3 className="font-display font-bold text-xl text-[#0F172A]">
                          {member.full_name}
                        </h3>
                      </div>
                    </div>
                    {member.bio && (
                      <p className="font-body text-[#475569] text-sm leading-relaxed mb-6">
                        {member.bio}
                      </p>
                    )}
                  </div>
                  {member.portfolio_url && (
                    <div className="pt-4 border-t border-slate-100 text-xs font-body">
                      <a
                        href={member.portfolio_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#2563EB] hover:underline"
                      >
                        Profile &#8599;
                      </a>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="py-24 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="max-w-xl mb-16">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
              Engineering Disciplines
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
              How we approach software architecture.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {PRINCIPLES.map(({ title, description }) => (
              <div key={title} className="studio-card rounded-2xl p-8">
                <div className="w-8 h-1 bg-[#2563EB] rounded-full mb-6" aria-hidden />
                <h3 className="font-display font-semibold text-xl text-[#0F172A] mb-3">{title}</h3>
                <p className="font-body text-[#475569] text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OPERATIONAL STANDARDS */}
      <section className="py-24 bg-[#F1F5F9] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#0D9488] mb-4 font-body">
                Governance &amp; Standards
              </p>
              <h2 className="font-display font-bold text-3xl text-[#0F172A] tracking-tight mb-6">
                Why enterprise operators trust our lab.
              </h2>
              <p className="font-body text-[#475569] text-sm leading-relaxed mb-6">
                Every software engagement adheres to strict operational playbooks designed to minimize business risk, protect data confidentiality, and guarantee deliverable outcomes.
              </p>
              <Link
                href="/insights"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:underline font-body"
              >
                Read our engineering insights &rarr;
              </Link>
            </div>

            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-8">
              {OPERATIONAL_STANDARDS.map(({ standard, detail }) => (
                <div key={standard} className="studio-card p-7 rounded-2xl">
                  <div className="w-5 h-1 rounded-full bg-[#2563EB] mb-4" aria-hidden />
                  <h3 className="font-display font-semibold text-[#0F172A] text-base mb-2">{standard}</h3>
                  <p className="font-body text-[#475569] text-sm leading-relaxed">{detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="py-24 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="max-w-xl mb-16">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
              Verified Evolution
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
              Operational track record.
            </h2>
          </div>

          <div className="space-y-6">
            {MILESTONES.map(({ year, event }) => (
              <div
                key={year}
                className="studio-card rounded-2xl p-8 flex flex-col md:flex-row md:items-start gap-6"
              >
                <div className="md:w-72 shrink-0">
                  <span className="font-display font-bold text-base text-[#2563EB]">{year}</span>
                </div>
                <p className="font-body text-[#475569] text-sm leading-relaxed flex-1">{event}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#2563EB] py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-8">
          <div>
            <h2 className="font-display font-bold text-3xl text-white tracking-tight">
              Ready to architect and ship?
            </h2>
            <p className="mt-2 font-body text-blue-100 text-base">
              Book an architecture audit or write directly to puravoxceo@gmail.com.
            </p>
          </div>
          <Link
            href="/audit"
            className="shrink-0 inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-[#2563EB] text-sm font-semibold font-body hover:bg-blue-50 transition-colors shadow-sm"
          >
            Book Architecture Audit
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  )
}
