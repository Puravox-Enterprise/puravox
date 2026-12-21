'use client'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

interface RevenueChartProps {
  revenueByMonth: number[] // Array of 12 numbers
}

const W = 860    // inner width
const H = 220    // inner height
const PAD_L = 56
const PAD_T = 16
const PAD_B = 36

const toX = (i: number) => PAD_L + (i / (MONTHS.length - 1)) * W

function fmtK(v: number) {
  return v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`
}

export default function RevenueChart({ revenueByMonth }: RevenueChartProps) {
  // Calculate cumulative total revenue for the graph
  const cumulativeRevenue: number[] = []
  let runningTotal = 0
  for (const v of revenueByMonth) {
    runningTotal += v
    cumulativeRevenue.push(runningTotal)
  }

  const MAX_REV = Math.max(...cumulativeRevenue, 100000)
  const MIN_REV = 0
  
  const toY = (v: number) => PAD_T + (1 - (v - MIN_REV) / (MAX_REV - MIN_REV)) * H
  
  const points = cumulativeRevenue.map((v, i) => ({ x: toX(i), y: toY(v), v }))
  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ')
  const areaPath = `M ${points[0].x},${points[0].y} ` +
    points.slice(1).map(p => `L ${p.x},${p.y}`).join(' ') +
    ` L ${points[points.length - 1].x},${PAD_T + H + PAD_B - PAD_B} L ${points[0].x},${PAD_T + H + PAD_B - PAD_B} Z`

  const Y_TICKS = [0, MAX_REV * 0.25, MAX_REV * 0.5, MAX_REV * 0.75, MAX_REV]
  const totalRevenue = cumulativeRevenue[cumulativeRevenue.length - 1]
  const currentYear = new Date().getFullYear()
  const currentMonthIdx = new Date().getMonth()
  const prevMonthCum = currentMonthIdx > 0 ? (cumulativeRevenue.at(currentMonthIdx - 1) ?? 0) : 0
  const currMonthCum = cumulativeRevenue.at(currentMonthIdx) ?? totalRevenue
  const growthPct =
    prevMonthCum > 0
      ? Number((((currMonthCum - prevMonthCum) / prevMonthCum) * 100).toFixed(1))
      : currMonthCum > 0
        ? 100
        : 0
  const growthPositive = growthPct >= 0

  const svgW = PAD_L + W + 20
  const svgH = PAD_T + H + PAD_B

  return (
    <div className="bg-adm-card border border-adm-border rounded-xl p-6">

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-adm-muted mb-1 font-body">
            Revenue Pipeline
          </p>
          <p className="font-display font-bold text-2xl text-adm-text">
            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalRevenue)}
          </p>
          <p className="text-xs text-adm-muted font-body mt-0.5">Based on project due dates ({currentYear})</p>
        </div>
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${
            growthPositive
              ? 'bg-adm-green/15 border-adm-green/20 text-adm-green'
              : 'bg-adm-red/15 border-adm-red/20 text-adm-red'
          }`}
        >
          <svg
            className={`w-3 h-3 ${growthPositive ? '' : 'rotate-180'}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
          <span className="text-xs font-medium font-body">
            {growthPositive ? '+' : ''}{growthPct}%
          </span>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full"
          style={{ minWidth: 480 }}
          aria-label={`Monthly revenue chart for FY ${currentYear}`}
          role="img"
        >
          <defs>
            {/* Area gradient */}
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#3B82F6" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines */}
          {Y_TICKS.map(tick => {
            const y = toY(tick)
            return (
              <g key={tick}>
                <line
                  x1={PAD_L} y1={y} x2={PAD_L + W} y2={y}
                  stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4"
                />
                <text
                  x={PAD_L - 8} y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#64748B"
                  fontFamily="var(--font-body)"
                >
                  {fmtK(tick)}
                </text>
              </g>
            )
          })}

          {/* Filled area */}
          <path d={areaPath} fill="url(#areaGrad)" />

          {/* Line */}
          <polyline
            points={polylinePoints}
            fill="none"
            stroke="#3B82F6"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="4" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
              {/* Tooltip on last point */}
              {i === points.length - 1 && (
                <g>
                  <rect
                    x={p.x - 28} y={p.y - 26} width="56" height="18"
                    rx="4" fill="#3B82F6"
                  />
                  <text
                    x={p.x} y={p.y - 13}
                    textAnchor="middle" fontSize="10"
                    fill="#ffffff" fontFamily="var(--font-body)" fontWeight="600"
                  >
                    {fmtK(p.v)}
                  </text>
                </g>
              )}
            </g>
          ))}

          {/* X-axis month labels */}
          {MONTHS.map((m, i) => (
            <text
              key={m}
              x={toX(i)} y={svgH - 4}
              textAnchor="middle"
              fontSize="10"
              fill="#64748B"
              fontFamily="var(--font-body)"
            >
              {m}
            </text>
          ))}
        </svg>
      </div>
    </div>
  )
}
