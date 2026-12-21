import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white border border-slate-200 rounded-2xl p-10 max-w-md w-full shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)]">
        <span className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-600 mb-4">
          404
        </span>
        <h1 className="text-3xl font-bold font-display text-[#0F172A] mb-3">Page Not Found</h1>
        <p className="text-slate-600 font-body text-sm mb-8">
          The requested route could not be located on puravox.tech.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 bg-[#2563EB] text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  )
}
