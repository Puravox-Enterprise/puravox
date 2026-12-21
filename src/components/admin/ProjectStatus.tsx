type Phase = 'Discovery' | 'Architecture' | 'Development' | 'QA' | 'Deployed'

export interface Project {
  project_id: string
  client:     string
  title:      string
  phase:      Phase
  progress:   number
  due_date:   string
  health:     'On Track' | 'At Risk' | 'Delayed'
  value_inr:  number
}

interface ProjectStatusProps {
  initialProjects: Project[]
}

const PHASE_ORDER: Phase[] = ['Discovery', 'Architecture', 'Development', 'QA', 'Deployed']

const HEALTH_STYLES: Record<Project['health'], string> = {
  'On Track': 'text-adm-green',
  'At Risk':  'text-adm-amber',
  'Delayed':  'text-adm-red',
}

const HEALTH_DOT: Record<Project['health'], string> = {
  'On Track': 'bg-adm-green',
  'At Risk':  'bg-adm-amber',
  'Delayed':  'bg-adm-red',
}

export default function ProjectStatus({ initialProjects }: ProjectStatusProps) {
  return (
    <div className="bg-adm-card border border-adm-border rounded-xl overflow-hidden">

      {/* Header */}
      <div className="px-6 py-4 border-b border-adm-border">
        <h3 className="font-display font-semibold text-adm-text text-base">
          Active Projects
        </h3>
        <p className="text-xs text-adm-muted font-body mt-0.5">
          {initialProjects.length} in-flight engagements
        </p>
      </div>

      {/* Cards */}
      <div className="divide-y divide-adm-border/50">
        {initialProjects.map(proj => {
          const phaseIdx     = PHASE_ORDER.indexOf(proj.phase)
          const progressFill = `${proj.progress}%`

          return (
            <div key={proj.project_id} className="px-6 py-5 hover:bg-white/[0.02] transition-colors">

              {/* Top row */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[11px] font-medium text-adm-muted font-body uppercase tracking-wider">{proj.project_id}</span>
                    <span className="text-[11px] text-adm-border">·</span>
                    <span className="text-[11px] text-adm-muted font-body">{proj.client}</span>
                  </div>
                  <p className="font-display font-semibold text-adm-text text-sm leading-snug truncate">
                    {proj.title}
                  </p>
                </div>

                {/* Health badge */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className={`w-1.5 h-1.5 rounded-full ${HEALTH_DOT[proj.health]}`} aria-hidden />
                  <span className={`text-xs font-medium font-body ${HEALTH_STYLES[proj.health]}`}>
                    {proj.health}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-medium text-adm-muted font-body">
                    {proj.phase}
                  </span>
                  <span className="text-[11px] font-medium text-adm-text font-body">
                    {proj.progress}%
                  </span>
                </div>
                <div className="h-1 w-full bg-adm-border rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-adm-accent transition-all duration-700"
                    style={{ width: progressFill }}
                    role="progressbar"
                    aria-valuenow={proj.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </div>

              {/* Phase pipeline */}
              <div className="flex items-center gap-1 mb-3">
                {PHASE_ORDER.map((phase, idx) => (
                  <div key={phase} className="flex items-center gap-1">
                    <div
                      className={`h-0.5 flex-1 rounded-full ${
                        idx < phaseIdx
                          ? 'bg-adm-accent'
                          : idx === phaseIdx
                          ? 'bg-adm-accent/60'
                          : 'bg-adm-border'
                      }`}
                      style={{ width: 28 }}
                    />
                    <div
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        idx < phaseIdx
                          ? 'bg-adm-accent'
                          : idx === phaseIdx
                          ? 'bg-adm-accent ring-2 ring-adm-accent/30'
                          : 'bg-adm-border'
                      }`}
                      title={phase}
                    />
                  </div>
                ))}
              </div>

              {/* Bottom meta */}
              <div className="flex items-center justify-between text-[11px] font-body text-adm-muted pt-3 border-t border-adm-border/50">
                <div className="flex items-center gap-1.5">
                  <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Due {new Date(proj.due_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(proj.value_inr || 0)}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
