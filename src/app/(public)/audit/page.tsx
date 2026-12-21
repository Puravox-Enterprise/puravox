import type { Metadata } from 'next'
import LeadCaptureForm from '@/components/LeadCaptureForm'

export const metadata: Metadata = {
  title: 'Architecture Audit & Project Scoping',
  description:
    'Book a 15-minute technical architecture audit with Puravox Enterprise. Direct scoping and delivery estimate within 48 hours.',
}

export default function AuditPage() {
  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-14">
          {/* Left Context */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
              Technical Intake
            </p>
            <h1 className="font-display font-bold text-4xl sm:text-5xl text-[#0F172A] tracking-tight leading-none mb-6">
              Book an Architecture Audit.
            </h1>
            <p className="font-body text-[#475569] text-base leading-relaxed mb-8">
              Share your system requirements, current bottlenecks, or product roadmap. You will receive a direct technical assessment and milestone proposal from Founder &amp; CEO Mohammed Shafee V.
            </p>

            <div className="space-y-4 mb-10">
              {[
                { label: 'Consultation', value: 'Free 15-minute architecture audit' },
                { label: 'Proposal Turnaround', value: 'Delivered within 48 hours' },
                { label: 'Direct Business Email', value: 'puravoxceo@gmail.com' },
              ].map(({ label, value }) => (
                <div key={label} className="studio-card p-4 rounded-xl">
                  <p className="text-[11px] uppercase tracking-wider text-[#64748B] font-body">{label}</p>
                  <p className="text-sm font-semibold text-[#0F172A] font-body mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-3 studio-card rounded-2xl p-8 lg:p-10">
            <LeadCaptureForm />
          </div>
        </div>
      </div>
    </div>
  )
}
