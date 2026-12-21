import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getCaseStudyBySlug } from '@/lib/catalog-data'

export const dynamic = 'force-dynamic'

interface WorkDetailProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: WorkDetailProps): Promise<Metadata> {
  const { slug } = await params
  const study = await getCaseStudyBySlug(slug)
  if (!study) return { title: 'Case Study Not Found' }
  return {
    title: `${study.title} | Work`,
    description: study.summary,
  }
}

export default async function WorkDetailPage({ params }: WorkDetailProps) {
  const { slug } = await params
  const study = await getCaseStudyBySlug(slug)
  if (!study) notFound()

  return (
    <article className="bg-[#F8FAFC] text-[#0F172A] min-h-screen pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6 lg:px-10">
        <div className="mb-8">
          <Link
            href="/work"
            className="text-xs uppercase tracking-widest text-[#2563EB] font-body font-semibold hover:underline"
          >
            &larr; Back to all case studies
          </Link>
        </div>

        <header className="mb-10 border-b border-slate-200 pb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-3 font-body">
            {study.client_name}
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] tracking-tight mb-5 leading-tight">
            {study.title}
          </h1>
          <p className="font-body text-[#475569] text-lg leading-relaxed mb-6">{study.summary}</p>
          {study.live_url && (
            <a
              href={study.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#1D4ED8] transition-colors font-body shadow-sm"
            >
              Visit Live Deployment &#8599;
            </a>
          )}
        </header>

        {study.cover_url && (
          <div className="relative w-full h-72 sm:h-96 rounded-2xl overflow-hidden border border-slate-200 mb-10 bg-white shadow-sm">
            <Image
              src={study.cover_url}
              alt={study.cover_alt}
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        )}

        <div className="bg-white rounded-2xl p-8 sm:p-12 border border-slate-200 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)] space-y-8 font-body text-[#475569] leading-relaxed">
          {study.challenge && (
            <section>
              <h2 className="font-display font-bold text-xl text-[#0F172A] mb-2">Engineering Challenge</h2>
              <p>{study.challenge}</p>
            </section>
          )}
          {study.architecture && (
            <section className="pt-6 border-t border-slate-200">
              <h2 className="font-display font-bold text-xl text-[#0F172A] mb-2">System Architecture</h2>
              <p>{study.architecture}</p>
            </section>
          )}
          {study.highlights.length > 0 && (
            <section className="pt-6 border-t border-slate-200">
              <h2 className="font-display font-bold text-xl text-[#0F172A] mb-3">Delivered Capabilities</h2>
              <ul className="space-y-2">
                {study.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" aria-hidden />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#0F172A] font-medium">
              Need a similar production system built for your organisation?
            </p>
            <Link
              href="/audit"
              className="shrink-0 px-6 py-3 rounded-lg bg-[#2563EB] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#1D4ED8] transition-colors"
            >
              Request Architecture Audit
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
