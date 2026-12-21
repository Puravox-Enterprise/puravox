import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { INSIGHTS_DATA, getArticleBySlug } from '@/lib/insights-data'

interface InsightArticlePageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return INSIGHTS_DATA.map((article) => ({
    slug: article.slug,
  }))
}

export async function generateMetadata({
  params,
}: InsightArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const article = getArticleBySlug(slug)

  if (!article) {
    return {
      title: 'Article Not Found',
    }
  }

  return {
    title: {
      absolute: `${article.title} | Puravox Enterprise`,
    },
    description: article.summary,
    keywords: article.tags,
    openGraph: {
      title: article.title,
      description: article.summary,
      url: `https://www.puravox.tech/insights/${article.slug}`,
      siteName: 'Puravox Enterprise',
      images: [{ url: '/opengraph-image.png' }],
      locale: 'en_US',
      type: 'article',
    },
  }
}

export default async function InsightArticlePage({ params }: InsightArticlePageProps) {
  const { slug } = await params
  const article = getArticleBySlug(slug)

  if (!article) {
    notFound()
  }

  return (
    <article className="bg-[#F8FAFC] text-[#0F172A] min-h-screen pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6 lg:px-10">
        {/* Navigation Breadcrumb */}
        <div className="mb-10">
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#2563EB] font-body hover:underline font-semibold"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to all insights
          </Link>
        </div>

        {/* Article Header */}
        <header className="mb-12 border-b border-slate-200 pb-10">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB] font-body bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
              {article.category}
            </span>
            <span className="text-slate-300 font-bold" aria-hidden>&bull;</span>
            <span className="text-xs text-[#64748B] font-body">{article.readTime}</span>
            <span className="text-slate-300 font-bold" aria-hidden>&bull;</span>
            <span className="text-xs text-[#64748B] font-body">{article.date}</span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] tracking-tight mb-6 leading-tight">
            {article.title}
          </h1>

          <p className="font-body text-[#475569] text-lg sm:text-xl leading-relaxed">
            {article.summary}
          </p>

          <div className="flex flex-wrap gap-2 mt-6">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono text-[#475569] bg-white px-2.5 py-1 rounded-md border border-slate-200"
              >
                #{tag}
              </span>
            ))}
          </div>
        </header>

        {/* Article Body */}
        <div className="bg-white rounded-2xl p-8 sm:p-12 lg:p-16 border border-slate-200 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)] font-body text-[#475569] text-base sm:text-[17px] leading-relaxed space-y-7">
          {article.content.map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return (
                <h2
                  key={idx}
                  className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A] pt-8 pb-1 border-t border-slate-200 first:pt-0 first:border-t-0"
                >
                  {paragraph.replace('### ', '')}
                </h2>
              )
            }
            if (paragraph.startsWith('1. ') || paragraph.startsWith('2. ') || paragraph.startsWith('3. ') || paragraph.startsWith('4. ')) {
              return (
                <div key={idx} className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 my-4">
                  <p className="text-[#0F172A] font-medium leading-relaxed">{paragraph}</p>
                </div>
              )
            }
            if (paragraph.startsWith('- ')) {
              return (
                <div key={idx} className="flex items-start gap-3 pl-2 sm:pl-4 text-[#475569]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2.5 shrink-0" aria-hidden />
                  <p className="leading-relaxed">{paragraph.replace('- ', '')}</p>
                </div>
              )
            }
            return (
              <p key={idx} className="text-[#475569] leading-relaxed">
                {paragraph}
              </p>
            )
          })}

          {/* Author/Operator Signoff Box */}
          <div className="mt-14 pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 bg-[#F1F5F9] -mx-8 sm:-mx-12 lg:-mx-16 -mb-8 sm:-mb-12 lg:-mb-16 p-8 sm:p-12 rounded-b-2xl">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#2563EB] font-body font-semibold mb-1">
                Authored by
              </p>
              <p className="font-display font-bold text-lg text-[#0F172A]">
                Puravox Enterprise Engineering Lab
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                Operator-led Next.js 15, AI agentic pipelines &amp; cloud systems architecture.
              </p>
            </div>
            <Link
              href="/audit"
              className="shrink-0 inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#2563EB] text-white text-xs font-semibold uppercase tracking-wider font-body hover:bg-[#1D4ED8] transition-colors"
            >
              Book Architecture Audit
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
