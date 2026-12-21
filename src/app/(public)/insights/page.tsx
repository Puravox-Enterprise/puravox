import type { Metadata } from 'next'
import Link from 'next/link'
import { INSIGHTS_DATA } from '@/lib/insights-data'

export const metadata: Metadata = {
  title: 'Engineering Insights & Guides',
  description:
    'Deep-dive technical articles, architecture patterns, and systems engineering blueprints authored by the operators at Puravox Enterprise.',
  keywords: [
    'software engineering guides',
    'Next.js 15 architecture',
    'agentic AI workflows',
    'multi-tenant SaaS',
    'edge compute',
    'Puravox Insights',
  ],
  openGraph: {
    title: 'Engineering Insights & Technical Guides | Puravox Enterprise',
    description:
      'Deep-dive technical articles, architecture patterns, and systems engineering blueprints authored by the operators at Puravox Enterprise.',
    url: 'https://www.puravox.tech/insights',
    siteName: 'Puravox Enterprise',
    images: [{ url: '/opengraph-image.png' }],
    locale: 'en_US',
    type: 'website',
  },
}

export default function InsightsPage() {
  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <section className="mb-14 border-b border-slate-200 pb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
            Engineering Insights &amp; Blueprints
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-end">
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-[#0F172A] tracking-tight leading-none">
              Architecture, Systems &amp; Execution.
            </h1>
            <p className="font-body text-[#475569] text-lg leading-relaxed">
              Practical blueprints, architectural trade-offs, and production engineering lessons drawn directly from our active Next.js 15, AI agentic, and distributed SaaS deployments.
            </p>
          </div>
        </section>

        {/* Article Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {INSIGHTS_DATA.map((article) => (
            <article
              key={article.slug}
              className="group studio-card rounded-2xl p-7 lg:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB] font-body bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                    {article.category}
                  </span>
                  <span className="text-xs text-[#64748B] font-body">{article.readTime}</span>
                </div>

                <h2 className="font-display font-bold text-xl text-[#0F172A] mb-3 group-hover:text-[#2563EB] transition-colors line-clamp-2 leading-snug">
                  <Link href={`/insights/${article.slug}`}>{article.title}</Link>
                </h2>

                <p className="font-body text-[#475569] text-sm leading-relaxed mb-6 line-clamp-3">
                  {article.summary}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap gap-1.5 mb-6 pt-2">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-mono text-[#475569] bg-[#F1F5F9] px-2 py-0.5 rounded border border-slate-200"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-[#64748B] font-body">{article.date}</span>
                  <Link
                    href={`/insights/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB] hover:underline font-body"
                  >
                    Read guide
                    <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
