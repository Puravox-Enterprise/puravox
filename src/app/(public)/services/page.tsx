import type { Metadata } from 'next'
import Link from 'next/link'
import { ServicesJsonLd } from '@/components/JsonLd'

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Puravox Enterprise offers custom web application development, SaaS platform architecture, AI systems, API integration, UI/UX design, and cloud DevOps.',
  keywords: ['services', 'web development', 'SaaS', 'AI systems', 'API integration', 'DevOps'],
  alternates: {
    canonical: '/services',
  },
  openGraph: {
    title: 'Services | Puravox Enterprise',
    description:
      'Puravox Enterprise offers custom web application development, SaaS platform architecture, AI systems, API integration, UI/UX design, and cloud DevOps.',
    url: 'https://www.puravox.tech/services',
    siteName: 'Puravox Enterprise',
    images: [{ url: '/opengraph-image.png' }],
    locale: 'en_US',
    type: 'website',
  },
}

const SERVICES = [
  {
    id: 'web-applications',
    tag: 'Core service',
    title: 'Custom Web Application Development',
    summary:
      'From zero to production-grade: we design, architect, and ship full-stack Next.js 15 web applications tuned for performance, security, and maintainability.',
    detail: [
      'Requirements discovery and technical scoping',
      'Database schema and API contract design',
      'Full-stack implementation (Next.js, TypeScript, PostgreSQL)',
      'Automated linting, typecheck, and end-to-end validation',
      'Production deployment with CI/CD pipeline configuration',
      'Post-launch monitoring and warranty coverage',
    ],
    deliverable: 'Production-ready web application with documentation and deployment runbook.',
  },
  {
    id: 'saas-platforms',
    tag: 'Core service',
    title: 'SaaS Platform Architecture',
    summary:
      'Multi-tenant infrastructure, billing systems, role-based access, and client portals that product teams rely on to scale B2B software.',
    detail: [
      'Multi-tenant data architecture and PostgreSQL RLS isolation',
      'Subscription billing and invoicing integration',
      'Role-based access control and session verification',
      'Client portal milestones and deliverable workflows',
      'Admin operations consoles and analytics',
      'Self-serve onboarding flows',
    ],
    deliverable: 'Scalable SaaS foundation ready for enterprise onboarding.',
  },
  {
    id: 'ai-automation',
    tag: 'Core service',
    title: 'AI Systems & Workflow Automation',
    summary:
      'Custom agentic pipelines, LLM orchestration, and B2B outreach automation built with deterministic guardrails.',
    detail: [
      'Multi-step LLM workflow & tool-calling architecture',
      'Strict Zod / schema validation on model outputs',
      'WhatsApp & CRM outreach automation pipelines',
      'Latency and token-cost optimization',
      'Audit logging and human-in-the-loop checkpoints',
    ],
    deliverable: 'Production AI workflow or automation engine integrated with your data.',
  },
  {
    id: 'api-backend',
    tag: 'Extended service',
    title: 'API & Backend Systems',
    summary:
      'RESTful APIs, webhook synchronization, and resilient relational schemas engineered for predictable throughput.',
    detail: [
      'API contract design and OpenAPI specification',
      'PostgreSQL schema design, indexing, and connection pooling',
      'Third-party webhook and payment gateway integrations',
      'Role-based endpoint authorization and magic-byte upload checks',
    ],
    deliverable: 'Documented, tested backend API layer with schema migrations.',
  },
  {
    id: 'ui-ux-design',
    tag: 'Extended service',
    title: 'UI/UX Design & Prototyping',
    summary:
      'High-clarity B2B interfaces engineered for conversion, accessibility, and fast daily operations.',
    detail: [
      'Information architecture and user flow mapping',
      'Responsive daylight design systems in Tailwind CSS',
      'Interactive prototypes and component libraries',
      'Core Web Vitals and accessibility optimization',
    ],
    deliverable: 'Production-ready React/Tailwind UI system.',
  },
  {
    id: 'devops-cloud',
    tag: 'Extended service',
    title: 'DevOps & Cloud Infrastructure',
    summary:
      'Automated deployments, edge caching, and security hardening across Vercel, Supabase, and cloud infrastructure.',
    detail: [
      'Cloud architecture setup (Vercel, Supabase, AWS/GCP)',
      'CI/CD pipeline configuration with automated checks',
      'Content Security Policy (CSP) and HTTP header hardening',
      'Private bucket storage and signed URL access flows',
    ],
    deliverable: 'Hardened deployment pipeline with environment runbooks.',
  },
]

const PROCESS = [
  {
    title: 'Discovery',
    description:
      'We evaluate your business context, user workflows, constraints, and measurable success criteria before writing a single line of code.',
  },
  {
    title: 'Architecture',
    description:
      'We produce a clear technical specification: database schema, API contracts, and milestone deliverables approved before build.',
  },
  {
    title: 'Development',
    description:
      'Focused sprints with live staging previews and client portal milestone tracking — full visibility with zero surprises.',
  },
  {
    title: 'Delivery',
    description:
      'Production deployment, build verification, full IP transfer, and a 30-day post-launch warranty period.',
  },
]

export default function ServicesPage() {
  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      <ServicesJsonLd />
      {/* Page Header */}
      <section className="pt-32 pb-20 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-5 font-body">
            Our services
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end">
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-[#0F172A] tracking-tight leading-none">
              End-to-end capability.<br />No gaps.
            </h1>
            <p className="font-body text-[#475569] text-lg leading-relaxed">
              Puravox Enterprise covers the full product lifecycle — from architecture scoping through production cloud deployment. Every system is designed, built, and shipped by an operator optimizing for reliability and speed.
            </p>
          </div>
        </div>
      </section>

      {/* Service Listings */}
      <section className="py-20 bg-[#F1F5F9]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-6">
          {SERVICES.map((service) => (
            <div
              key={service.id}
              className="group studio-card rounded-2xl p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                  <span className="text-xs font-semibold text-[#2563EB] font-body uppercase tracking-widest block mb-3">
                    {service.tag}
                  </span>
                  <h2 className="font-display font-bold text-2xl text-[#0F172A] tracking-tight mb-3 leading-snug">
                    {service.title}
                  </h2>
                  <p className="font-body text-[#475569] text-sm leading-relaxed">
                    {service.summary}
                  </p>
                </div>

                <div className="lg:col-span-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#64748B] mb-4 font-body">
                    Scope includes
                  </p>
                  <ul className="space-y-2.5">
                    {service.detail.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0D9488] shrink-0" aria-hidden />
                        <span className="font-body text-sm text-[#334155]">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-1 flex flex-col justify-between gap-8">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#64748B] mb-3 font-body">
                      What you receive
                    </p>
                    <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                      <p className="font-body text-sm text-[#1E40AF] font-medium leading-relaxed">
                        {service.deliverable}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/audit"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:underline font-body"
                  >
                    Request a proposal for this service &rarr;
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture Standards */}
      <section className="py-20 border-t border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0D9488] mb-3 font-body">
              Engineering Baseline
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0F172A] tracking-tight">
              Non-negotiable architectural standards.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                num: '01 / Security & Isolation',
                title: 'Zero-Trust Data Isolation',
                body: 'PostgreSQL Row-Level Security (RLS), HttpOnly session verification, signed private deliverable URLs, and hardened Content Security Policies.',
                bullets: ['Supabase Postgres RLS', 'Magic-byte upload validation', 'HttpOnly session cookies'],
              },
              {
                num: '02 / Edge Performance',
                title: 'Lean Server-First Architecture',
                body: 'Next.js 15 App Router Server Components, streaming React Suspense boundaries, and optimized media payloads via Next/Image.',
                bullets: ['Vercel Edge routing', 'Optimized asset delivery', 'Clean Core Web Vitals'],
              },
              {
                num: '03 / Clean Handover',
                title: '100% IP & Portal Visibility',
                body: 'You retain full intellectual property ownership upon milestone settlement, with live milestone approvals and deliverable tracking in the Client Portal.',
                bullets: ['Full repository & schema ownership', 'Client Portal sign-off', '30-day warranty included'],
              },
            ].map((card) => (
              <div key={card.num} className="studio-card p-8 rounded-2xl">
                <span className="font-mono text-xs font-semibold text-[#2563EB] uppercase tracking-widest block mb-3">
                  {card.num}
                </span>
                <h3 className="font-display font-bold text-xl text-[#0F172A] mb-3">{card.title}</h3>
                <p className="font-body text-[#475569] text-sm leading-relaxed mb-4">{card.body}</p>
                <ul className="text-xs text-[#64748B] space-y-1.5 font-mono">
                  {card.bullets.map((b) => (
                    <li key={b}>&bull; {b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-24 border-t border-slate-200 bg-[#F1F5F9]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
            Engagement process
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0F172A] tracking-tight mb-14">
            How a Puravox project runs.
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PROCESS.map(({ title, description }, i) => (
              <div key={title} className="studio-card relative p-6 rounded-2xl">
                <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mb-5">
                  <span className="font-display font-bold text-xs text-[#2563EB]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-[#0F172A] text-lg mb-3">{title}</h3>
                <p className="font-body text-[#475569] text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 text-center">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0F172A] tracking-tight mb-4">
            Not sure which service you need?
          </h2>
          <p className="font-body text-[#475569] text-base mb-8 max-w-xl mx-auto">
            Describe your goal and we&apos;ll recommend the right engagement model and scope during a free 15-minute architecture audit.
          </p>
          <Link
            href="/audit"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#2563EB] text-white text-sm font-semibold font-body hover:bg-[#1D4ED8] transition-colors shadow-[0_10px_24px_-6px_rgba(37,99,235,0.4)]"
          >
            Book Architecture Audit
          </Link>
        </div>
      </section>
    </div>
  )
}
