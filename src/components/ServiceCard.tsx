interface ServiceCardProps {
  icon:        React.ReactNode
  title:       string
  description: string
  index?:      number
}

export default function ServiceCard({
  icon,
  title,
  description,
}: ServiceCardProps) {
  return (
    <div className="group studio-card relative p-7 rounded-xl">
      <div className="flex items-start justify-between mb-5">
        <div className="w-10 h-10 rounded-lg bg-[#F1F5F9] border border-slate-200 flex items-center justify-center text-[#2563EB]">
          {icon}
        </div>
        <span
          className="opacity-0 group-hover:opacity-100 transition-opacity text-[#2563EB]"
          aria-hidden
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 13L13 3M13 3H5M13 3V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>

      <h3 className="font-display font-semibold text-lg text-[#0F172A] mb-2 leading-snug">
        {title}
      </h3>
      <p className="font-body text-sm text-[#475569] leading-relaxed">
        {description}
      </p>
    </div>
  )
}
