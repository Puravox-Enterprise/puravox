import Link from 'next/link'
import Image from 'next/image'
import logoImg from '@/assets/favicon.png'

const LINKS_COMPANY = [
  { label: 'Services',           href: '/services' },
  { label: 'Work',               href: '/work'     },
  { label: 'Products',           href: '/products' },
  { label: 'Insights',           href: '/insights' },
  { label: 'About',              href: '/about'    },
  { label: 'Architecture Audit', href: '/audit'    },
]

const LINKS_LEGAL = [
  { label: 'Privacy Policy',   href: '/privacy' },
  { label: 'Terms of Service', href: '/terms'   },
  { label: 'Client Portal',    href: '/login'   },
]

export default function Footer() {
  return (
    <footer className="bg-[#F1F5F9] text-[#0F172A] border-t border-slate-200">
      <div className="border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-3">
              <Image
                src={logoImg}
                alt="Puravox Logo"
                width={72}
                height={48}
                className="w-[72px] h-[48px] object-contain"
              />
              <p className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#0F172A]">
                Pura<span className="text-[#2563EB]">vox</span>.
              </p>
            </div>
            <p className="mt-3 text-sm text-[#475569] font-body leading-relaxed max-w-sm">
              Puravox Enterprise &mdash; Software that grows your Business. Registered Indian MSME engineering studio operating from Melvisharam, Ranipet District, Tamil Nadu, India.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#475569] font-body">
              <a href="mailto:puravoxceo@gmail.com" className="hover:text-[#2563EB] transition-colors font-medium">
                puravoxceo@gmail.com
              </a>
              <span aria-hidden>&bull;</span>
              <a href="tel:+917904989997" className="hover:text-[#2563EB] transition-colors font-medium">
                +91 79049 89997
              </a>
              <span aria-hidden>&bull;</span>
              <a
                href="https://github.com/Puravox-Enterprise"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#2563EB] transition-colors font-medium"
              >
                GitHub (Puravox-Enterprise)
              </a>
              <span aria-hidden>&bull;</span>
              <a
                href="https://shafee-portfolio.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#2563EB] transition-colors font-medium"
              >
                Founder Portfolio
              </a>
            </div>
          </div>

          {/* Platform links */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#64748B] mb-5 font-body">
              Platform
            </p>
            <ul className="space-y-3">
              {LINKS_COMPANY.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-[#475569] hover:text-[#2563EB] transition-colors font-body"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Access */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#64748B] mb-5 font-body">
              Governance &amp; Access
            </p>
            <ul className="space-y-3">
              {LINKS_LEGAL.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-[#475569] hover:text-[#2563EB] transition-colors font-body"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-[#64748B] font-body">
          &copy; 2026 Puravox Enterprise. All rights reserved.
        </p>
        <p className="text-xs text-[#64748B] font-body">
          Founded by Mohammed Shafee V &bull; Melvisharam, Tamil Nadu, India
        </p>
      </div>
    </footer>
  )
}
