import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getCaseStudies } from '@/lib/catalog-data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Work & Case Studies',
  description:
    'Production web applications, mobility booking platforms, and commercial deployments engineered by Puravox Enterprise.',
}

export default async function WorkPage() {
  const caseStudies = await getCaseStudies()

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <section className="mb-14 border-b border-slate-200 pb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
            Shipped Production Systems
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-end">
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-[#0F172A] tracking-tight leading-none">
              Verified Client Deployments.
            </h1>
            <p className="font-body text-[#475569] text-lg leading-relaxed">
              Real commercial applications architected, deployed, and maintained in production by Puravox Enterprise.
            </p>
          </div>
        </section>

        {/* Case Studies Grid or Intentional Empty State */}
        {caseStudies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
            <h2 className="font-display font-bold text-xl text-[#0F172A] mb-2">
              No case studies published yet
            </h2>
            <p className="font-body text-sm text-[#475569] max-w-md mx-auto mb-6">
              Case studies added in the Puravox Admin CMS will appear here with cover photography and architecture notes.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/audit"
                className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#1D4ED8] transition-colors"
              >
                Book Architecture Audit
              </Link>
              <Link
                href="/admin/cms"
                className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-[#0F172A] text-xs font-semibold uppercase tracking-wider hover:border-[#2563EB] transition-colors"
              >
                Manage in Admin CMS
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {caseStudies.map((study) => (
              <article
                key={study.slug}
                className="group studio-card rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {study.cover_url ? (
                    <div className="relative w-full h-48 bg-slate-100 border-b border-slate-200">
                      <Image
                        src={study.cover_url}
                        alt={study.cover_alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 400px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-36 bg-gradient-to-br from-blue-50 via-slate-50 to-teal-50 flex items-end p-6 border-b border-slate-200">
                      <span className="font-mono text-xs uppercase tracking-widest text-[#2563EB] font-semibold">
                        {study.client_name}
                      </span>
                    </div>
                  )}

                  <div className="p-7">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB] font-body mb-2">
                      {study.client_name}
                    </p>
                    <h2 className="font-display font-bold text-xl text-[#0F172A] mb-3 group-hover:text-[#2563EB] transition-colors">
                      <Link href={`/work/${study.slug}`}>{study.title}</Link>
                    </h2>
                    <p className="font-body text-[#475569] text-sm leading-relaxed line-clamp-3">
                      {study.summary}
                    </p>
                  </div>
                </div>

                <div className="px-7 pb-7 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    href={`/work/${study.slug}`}
                    className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] hover:underline font-body"
                  >
                    Case Study &rarr;
                  </Link>
                  {study.live_url && (
                    <a
                      href={study.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors font-mono"
                    >
                      Live Site &#8599;
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
