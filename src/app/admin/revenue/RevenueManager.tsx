'use client'

type MetricGroup = {
  confirmedRevenue: number
  pipelineValue:    number
  avgProjectValue:  number
  projectCount:     number
  revenueByPhase:   { phase: string; totalUSD: number }[]
}

type Invoice = {
  id:      string
  client:  string
  project: string
  amount?:  number
  status:  'Paid' | 'Pending'
  dueDate: string
}

interface RevenueManagerProps {
  metrics:  MetricGroup
  invoices: Invoice[]
}

export default function RevenueManager({ metrics, invoices }: RevenueManagerProps) {
  // Target goal set to ₹1,00,00,000 (1 Crore)
  const TARGET_CONFIRMED = 10000000 
  const rawPct = (metrics.confirmedRevenue / TARGET_CONFIRMED) * 100
  const pctConfirmed = Math.min(100, Number(rawPct.toFixed(1)))

  return (
    <div className="space-y-7 max-w-[1400px]">
      {/* Page Header */}
      <div>
        <h1 className="font-display font-bold text-2xl text-adm-text">Revenue &amp; Accounts</h1>
        <p className="text-sm text-adm-muted font-body mt-0.5">
          Overview of qualified pipeline, confirmed revenue, average contract sizes, and billing statuses.
        </p>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Confirmed Revenue */}
        <div className="bg-adm-card border border-adm-border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold tracking-wider text-adm-muted uppercase font-body">
              Confirmed Revenue
            </span>
            <div className="p-1.5 rounded-lg bg-adm-green/10 text-adm-green">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="font-display font-bold text-2xl text-adm-text tracking-tight">
            ₹{metrics.confirmedRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-adm-muted font-body mt-1">
            Deployed &amp; Closed contracts
          </p>
        </div>

        {/* Pipeline Value */}
        <div className="bg-adm-card border border-adm-border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold tracking-wider text-adm-muted uppercase font-body">
              Pipeline Value
            </span>
            <div className="p-1.5 rounded-lg bg-adm-accent/10 text-adm-accent">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
            </div>
          </div>
          <p className="font-display font-bold text-2xl text-adm-text tracking-tight">
            ₹{metrics.pipelineValue.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-adm-muted font-body mt-1">
            Active in-flight contract sizes
          </p>
        </div>

        {/* Average Project Size */}
        <div className="bg-adm-card border border-adm-border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold tracking-wider text-adm-muted uppercase font-body">
              Average Contract
            </span>
            <div className="p-1.5 rounded-lg bg-adm-amber/10 text-adm-amber">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
          <p className="font-display font-bold text-2xl text-adm-text tracking-tight">
            ₹{metrics.avgProjectValue.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-adm-muted font-body mt-1">
            Per engaged client contract
          </p>
        </div>

        {/* Total Engagements */}
        <div className="bg-adm-card border border-adm-border rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold tracking-wider text-adm-muted uppercase font-body">
              Total Engagements
            </span>
            <div className="p-1.5 rounded-lg bg-white/5 text-adm-text">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
          <p className="font-display font-bold text-2xl text-adm-text tracking-tight">
            {metrics.projectCount}
          </p>
          <p className="text-[10px] text-adm-muted font-body mt-1">
            Total active client accounts
          </p>
        </div>
      </div>

      {/* Grid: SVG Performance charts & Aggregations */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Milestone Progress Bar */}
        <div className="lg:col-span-2 bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-adm-text text-sm mb-1">
              Milestone Progress
            </h3>
            <p className="text-xs text-adm-muted font-body mb-5">
              Accumulated billing progress toward the ₹1 Crore (₹10,000,000) annual operations milestone.
            </p>

            {/* Circular/Semi-circular status */}
            <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
              {/* SVG Ring */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#E2E8F0"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#2563EB"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * pctConfirmed) / 100}
                  strokeLinecap="round"
                />
              </svg>
              {/* Value display */}
              <div className="absolute text-center">
                <p className="font-display font-bold text-2xl text-adm-text">{pctConfirmed}%</p>
                <p className="text-[10px] text-adm-muted uppercase font-body mt-0.5">Achieved</p>
              </div>
            </div>
          </div>

          <div className="text-center mt-4">
            <p className="text-xs text-adm-text font-semibold font-body">
              ₹{metrics.confirmedRevenue.toLocaleString('en-IN')} / ₹1,00,00,000
            </p>
            <p className="text-[10px] text-adm-muted font-body mt-0.5">
              Remaining: ₹{(Math.max(0, 10000000 - metrics.confirmedRevenue)).toLocaleString('en-IN')} INR
            </p>
          </div>
        </div>

        {/* Pipeline Distribution Chart */}
        <div className="lg:col-span-3 bg-adm-card border border-adm-border rounded-xl p-6 shadow-sm">
          <h3 className="font-display font-semibold text-adm-text text-sm mb-1">
            Contract Pipeline by Development Phase
          </h3>
          <p className="text-xs text-adm-muted font-body mb-6">
            Allocated client budgets currently moving through operations pipeline.
          </p>

          <div className="space-y-4 pt-2">
            {metrics.revenueByPhase.length === 0 ? (
              <p className="text-xs text-adm-muted font-body text-center py-10">
                No active phase financial data found.
              </p>
            ) : (
              metrics.revenueByPhase.map(item => {
                const maxVal = Math.max(...metrics.revenueByPhase.map(r => r.totalUSD), 1)
                const widthPct = Math.round((item.totalUSD / maxVal) * 100)

                return (
                  <div key={item.phase} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-body">
                      <span className="text-adm-text font-medium">{item.phase}</span>
                      <span className="text-adm-muted font-semibold">
                        ₹{item.totalUSD.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-adm-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-adm-accent rounded-full transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Invoices List Table */}
      <div className="bg-adm-card border border-adm-border rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-adm-border">
          <h3 className="font-display font-semibold text-adm-text text-sm">
            Active Accounts &amp; Billing Invoices
          </h3>
          <p className="text-xs text-adm-muted font-body mt-0.5">
            Invoice generation matching active client projects.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-adm-border bg-adm-surface/30">
                {['Invoice ID', 'Client', 'Project Description', 'Amount', 'Payment Status', 'Due Date'].map(h => (
                  <th
                    key={h}
                    className="px-6 py-3.5 text-[11px] font-medium uppercase tracking-widest text-adm-muted font-body"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-adm-border/40">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-adm-muted font-body">
                    No active accounts or invoices.
                  </td>
                </tr>
              ) : (
                invoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-white/[0.01] transition-colors">
                    {/* ID */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-adm-text font-bold font-body">
                      {inv.id}
                    </td>

                    {/* Client */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-body text-adm-text font-semibold">{inv.client}</span>
                    </td>

                    {/* Project */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-body text-adm-muted text-xs">{inv.project}</span>
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-adm-text font-body">
                      {inv.amount ? `₹${inv.amount.toLocaleString('en-IN')}` : '—'}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-body border ${
                          inv.status === 'Paid'
                            ? 'bg-adm-green/15 text-adm-green border-adm-green/20'
                            : 'bg-adm-amber/15 text-adm-amber border-adm-amber/20'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>

                    {/* Due date */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-adm-muted font-body">
                      {new Date(inv.dueDate).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
