import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy for Puravox Enterprise (puravox.tech), detailing project submission data, client portal security, infrastructure, and DPDP Act 2023 rights.',
}

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6 lg:px-10">
        <section className="mb-12 border-b border-slate-200 pb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
            Data Handling &amp; Privacy
          </p>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-[#0F172A] tracking-tight leading-none mb-4">
            Privacy Policy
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
              1. Purpose &amp; Commitment
            </h2>
            <p>
              Puravox Enterprise, led by Founder &amp; CEO{' '}
              <span className="text-[#0F172A] font-semibold">Mohammed Shafee V</span> in Tamil Nadu, India, operates{' '}
              <a href="https://puravox.tech" className="text-[#2563EB] hover:underline font-medium">
                https://puravox.tech
              </a>
              . Puravox Enterprise collects only the information strictly required to evaluate project submissions, manage active client builds, and secure portal access. Puravox Enterprise does not run third-party advertising networks and never sells, rents, or trades client or visitor data.
            </p>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              2. Information Collected &amp; How It Is Used
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Project &amp; Audit Submissions</p>
                <p className="text-[#475569] text-sm mt-1">
                  Name, email address, phone number, company name, project requirements, and budget range submitted through the intake form—used solely to prepare technical proposals and communicate regarding the requested project.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Client Portal Accounts</p>
                <p className="text-[#475569] text-sm mt-1">
                  Name, email address, and authentication credentials created during sign-up or sign-in—used to authenticate the Client and restrict project visibility strictly to the assigned Client account.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Project Files &amp; Deliverables</p>
                <p className="text-[#475569] text-sm mt-1">
                  Design assets, screenshots, staging links, milestone approvals, and change requests uploaded during an active engagement—stored privately and accessible only to Puravox Enterprise and the authorized Client.
                </p>
              </div>
            </div>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              3. Client Data Security &amp; Isolation
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Encrypted Sessions</p>
                <p className="text-[#475569] text-sm mt-1">
                  Portal authentication relies on encrypted, HTTP-only session cookies strictly for verifying identity. No cross-site advertising or behavioral tracking cookies are used.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Access Isolation</p>
                <p className="text-[#475569] text-sm mt-1">
                  Client project records and private deliverable files are isolated per client account using database row-level security and time-limited signed file links.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="text-[#0F172A] text-sm font-semibold">Infrastructure</p>
                <p className="text-[#475569] text-sm mt-1">
                  Puravox Enterprise hosts and processes platform data on Vercel (application delivery), Google Firebase Authentication (account sign-in), and Supabase (PostgreSQL database and encrypted file storage).
                </p>
              </div>
            </div>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              4. Data Retention &amp; Client Control
            </h2>
            <ul className="space-y-2 pl-1">
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" aria-hidden />
                <span>
                  Project records and deliverable histories are retained for the duration of the engagement and support window so the Client can access handoff documentation.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" aria-hidden />
                <span>
                  Under India&apos;s Digital Personal Data Protection (DPDP) Act, 2023, any user or Client may request a copy, correction, or permanent deletion of their personal and account records by emailing{' '}
                  <a href="mailto:puravoxceo@gmail.com" className="text-[#2563EB] underline hover:text-[#1D4ED8]">
                    puravoxceo@gmail.com
                  </a>
                  .
                </span>
              </li>
            </ul>
          </section>

          <section className="pt-6 border-t border-slate-200">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#0F172A] mb-3">
              5. Contact
            </h2>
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
              <Link href="/terms" className="text-[#2563EB] font-medium hover:underline">
                Terms of Service
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
