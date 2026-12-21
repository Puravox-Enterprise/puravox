import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getProducts } from '@/lib/catalog-data'
import { ProductsJsonLd } from '@/components/JsonLd'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Proprietary Products',
  description:
    'Proprietary AI platforms and B2B automation software engineered by Puravox Enterprise, including Zufex AI.',
  alternates: {
    canonical: '/products',
  },
}

export default async function ProductsPage() {
  const products = await getProducts()

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A] min-h-screen pt-32 pb-24">
      <ProductsJsonLd />
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header */}
        <section className="mb-14 border-b border-slate-200 pb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-4 font-body">
            Proprietary Software Lab
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-end">
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-[#0F172A] tracking-tight leading-none">
              Products Built In-House.
            </h1>
            <p className="font-body text-[#475569] text-lg leading-relaxed">
              Alongside enterprise client engineering, Puravox Enterprise develops proprietary AI platforms and B2B automation tooling.
            </p>
          </div>
        </section>

        {/* Products Grid or Intentional Empty State */}
        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
            <h2 className="font-display font-bold text-xl text-[#0F172A] mb-2">
              No products published yet
            </h2>
            <p className="font-body text-sm text-[#475569] max-w-md mx-auto mb-6">
              Proprietary software products added in the Puravox Admin CMS will render here automatically.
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {products.map((product) => (
              <div
                key={product.slug}
                className="studio-card rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {product.cover_url && (
                    <div className="relative w-full h-52 bg-slate-100 border-b border-slate-200">
                      <Image
                        src={product.cover_url}
                        alt={product.cover_alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 600px"
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="p-8">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0D9488] bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-md font-body">
                        {product.status}
                      </span>
                    </div>
                    <h2 className="font-display font-bold text-2xl text-[#0F172A] mb-2">{product.name}</h2>
                    {product.tagline && (
                      <p className="text-sm font-semibold text-[#2563EB] mb-4 font-body">{product.tagline}</p>
                    )}
                    <p className="font-body text-[#475569] text-sm leading-relaxed mb-6">
                      {product.description}
                    </p>
                    {product.stack_tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {product.stack_tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs font-mono text-[#475569] bg-[#F1F5F9] px-2.5 py-1 rounded border border-slate-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-8 py-5 bg-[#F1F5F9] border-t border-slate-200 flex items-center justify-between">
                  {product.live_url ? (
                    <a
                      href={product.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] hover:underline font-body"
                    >
                      Launch Product &#8599;
                    </a>
                  ) : (
                    <span className="text-xs font-mono text-[#64748B]">Private B2B Deployment</span>
                  )}
                  <Link
                    href="/audit"
                    className="text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors font-body"
                  >
                    Request Custom Deployment &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
