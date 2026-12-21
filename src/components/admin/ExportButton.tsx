'use client'

import { useState } from 'react'

export interface ExportKPIs {
  previousMonthRevenue: number
  activeProjects: number
  recentLeads: number
  pipelineValue: number
}

export interface ExportProjectRow {
  project_id: string
  client: string
  title: string
  phase: string
  progress: number
  value_inr: number | null
}

interface ExportButtonProps {
  kpis: ExportKPIs
  projects: ExportProjectRow[]
}

function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? '')
  return `"${str.replace(/"/g, '""')}"`
}

function formatINR(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val)
}

export default function ExportButton({ kpis, projects }: ExportButtonProps) {
  const [downloading, setDownloading] = useState(false)

  const triggerExport = () => {
    setDownloading(true)

    try {
      const lines: string[] = [
        'Puravox Enterprise — Operations Console Analytics Report',
        `Export Date,${csvEscape(new Date().toLocaleDateString('en-GB'))}`,
        '',
        'Metric,Value',
        `Previous Month Revenue,${csvEscape(formatINR(kpis.previousMonthRevenue))}`,
        `Active Projects,${kpis.activeProjects}`,
        `New Leads (30 Days),${kpis.recentLeads}`,
        `Pipeline Value,${csvEscape(formatINR(kpis.pipelineValue))}`,
        '',
        'Projects Portfolio',
        'Project ID,Client,Title,Phase,Progress,Value (INR)',
      ]

      projects.forEach((p) => {
        lines.push(
          [
            csvEscape(p.project_id),
            csvEscape(p.client),
            csvEscape(p.title),
            csvEscape(p.phase),
            csvEscape(`${p.progress}%`),
            csvEscape(formatINR(p.value_inr || 0)),
          ].join(',')
        )
      })

      const csvContent = lines.join('\n') + '\n'
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.setAttribute('href', url)
      link.setAttribute(
        'download',
        `puravox_analytics_report_${new Date().toISOString().split('T')[0]}.csv`
      )
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <button
      onClick={triggerExport}
      disabled={downloading}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-adm-accent/15 border border-adm-accent/25
                 text-sm font-semibold text-adm-accent font-body hover:bg-adm-accent/25 transition-colors disabled:opacity-55"
    >
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      {downloading ? 'Preparing...' : 'Export Report'}
    </button>
  )
}
