import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of Service for Puravox Enterprise (puravox.tech), covering scope of engagement, project submission and execution workflow, code ownership, and Tamil Nadu, India jurisdiction.',
}

export default function TermsOfServicePage() {
  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6 lg:px-10">
        <section className="mb-12 border-b border-slate-200 pb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
            Governance &amp; Client Terms
          </p>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-[#0F172A] tracking-tight leading-none mb-4">
            Terms of Service
          </h1>
          <p className="font-body text-[#64748B] text-sm">
            Effective Date: December 15, 2026 &bull; Puravox Enterprise (
            <a href="https://puravox.tech" className="text-[#2563EB] hover:underline">
              puravox.tech
            </a>
            )
          </p>
        </section>

        <div className="bg-white rounded-2xl p-8 sm:p-12 lg:p-14 border border-slate-200 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)] font-body text-[#475569] text-base leading-relaxed space-y-8">
          <section>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              1. Scope of Engagement
            </h2>
            <p>
              Puravox Enterprise, led by Founder &amp; CEO{' '}
              <span className="text-[#0F172A] font-semibold">Mohammed Shafee V</span> in Tamil Nadu, India, builds custom websites, web applications, SaaS platforms, and AI automation systems via{' '}
              <a href="https://puravox.tech" className="text-[#2563EB] hover:underline font-medium">
                https://puravox.tech
              </a>
              . Accessing this website or engaging Puravox Enterprise constitutes acceptance of these Terms. Specific project deliverables, timelines, milestones, and fees are defined in the written proposal or project agreement confirmed between Puravox Enterprise and the Client.
            </p>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              2. Project Submission &amp; Execution Workflow
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Project Intake</p>
                <p className="text-[#475569] text-sm mt-1">
                  Prospective clients submit project requirements, scope, and contact details through the Architecture Audit intake form on puravox.tech. Puravox Enterprise reviews every submission and responds with a technical scope and timeline estimate.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Active Client Workspace</p>
                <p className="text-[#475569] text-sm mt-1">
                  Once an engagement begins, the Client receives authenticated portal access to track build phases (Discovery, Architecture, Development, QA, Deployment, and Closure), inspect staging previews, and review project updates.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Milestone Sign-Off &amp; Change Requests</p>
                <p className="text-[#475569] text-sm mt-1">
                  Completed phases are submitted inside the Client Portal for formal Client approval. Any feature additions, scope changes, or priority revisions requested after scope lock are logged as change requests for timeline and cost evaluation before execution.
                </p>
              </div>
            </div>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              3. Ownership of Site, Code &amp; Intellectual Property
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Client-Owned Deliverables</p>
                <p className="text-[#475569] text-sm mt-1">
                  Upon full payment of all agreed project fees, Puravox Enterprise transfers 100% ownership of the custom website, application source code, database schemas, and project assets created specifically for the Client, along with full administrative control of the Client&apos;s domains, hosting, and repositories.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Puravox Enterprise Proprietary Assets</p>
                <p className="text-[#475569] text-sm mt-1">
                  Puravox Enterprise retains exclusive ownership of its independent software products (including Zufex AI), internal automation tools, and reusable foundational code libraries developed outside the Client&apos;s proprietary business logic.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Portfolio Reference</p>
                <p className="text-[#475569] text-sm mt-1">
                  Unless restricted by a written Non-Disclosure Agreement (NDA), Puravox Enterprise may reference the live public URL and high-level engineering scope of completed launches in its work showcase.
                </p>
              </div>
            </div>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              4. Client Responsibilities &amp; Handoff
            </h2>
            <ul className="space-y-2 pl-1">
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" aria-hidden />
                <span>
                  The Client is responsible for providing accurate business information, branding assets, domain/registrar access, and timely milestone feedback required to keep delivery on schedule.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" aria-hidden />
                <span>
                  Following final deployment and handoff, Puravox Enterprise provides a defined post-launch defect support window as stated in the project agreement. Issues resulting from unauthorized third-party code edits, expired client domain/cloud renewals, or external API provider outages fall outside standard defect coverage.
                </span>
              </li>
            </ul>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              5. Acceptable Use &amp; Account Security
            </h2>
            <p>
              Clients and visitors must keep their portal credentials confidential and must not attempt unauthorized access to restricted administrative systems, non-public storage buckets, or other clients&apos; workspaces.
            </p>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              6. Governing Law &amp; Contact
            </h2>
            <p className="mb-4">
              These Terms are governed by the laws of India, with exclusive jurisdiction in the courts of{' '}
              <span className="text-[#0F172A] font-semibold">Tamil Nadu, India</span>.
            </p>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm space-y-1">
              <p>
                <strong className="text-[#0F172A]">Entity:</strong> Puravox Enterprise (Tamil Nadu, India)
              </p>
              <p>
                <strong className="text-[#0F172A]">Founder &amp; CEO:</strong> Mohammed Shafee V
              </p>
              <p>
                <strong className="text-[#0F172A]">Email:</strong>{' '}
                <a href="mailto:puravoxceo@gmail.com" className="text-[#2563EB] underline hover:text-[#1D4ED8]">
                  puravoxceo@gmail.com
                </a>
              </p>
            </div>
            <p className="mt-6 text-sm text-[#64748B]">
              See also the{' '}
              <Link href="/privacy" className="text-[#2563EB] font-medium hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
