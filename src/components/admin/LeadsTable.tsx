'use client'

import { useState } from 'react'

// Using exported Lead interface below

export interface Lead {
  id:        string
  name:      string
  company:   string
  email:     string
  scope:     string
  created_at: string
  status:    'New' | 'Contacted' | 'Qualified' | 'Closed'
}

interface LeadsTableProps {
  initialLeads: Lead[]
}
const STATUS_STYLES: Record<Lead['status'], string> = {
  New:       'bg-adm-accent/15 text-adm-accent border-adm-accent/25',
  Contacted: 'bg-adm-amber/15 text-adm-amber border-adm-amber/25',
  Qualified: 'bg-adm-green/15 text-adm-green border-adm-green/25',
  Closed:    'bg-adm-muted/15 text-adm-muted border-adm-muted/25',
}

export default function LeadsTable({ initialLeads }: LeadsTableProps) {
  const [filter, setFilter] = useState<Lead['status'] | 'All'>('All')

  const visible = filter === 'All' ? initialLeads : initialLeads.filter(l => l.status === filter)

  const FILTERS: (Lead['status'] | 'All')[] = ['All', 'New', 'Contacted', 'Qualified', 'Closed']

  return (
    <div className="bg-adm-card border border-adm-border rounded-xl overflow-hidden">

      {/* Header */}
      <div className="px-6 py-4 border-b border-adm-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-display font-semibold text-adm-text text-base">
            Recent Leads
          </h3>
          <p className="text-xs text-adm-muted font-body mt-0.5">
            {visible.length} of {initialLeads.length} entries
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-md text-xs font-medium font-body border transition-colors ${
                filter === f
                  ? 'bg-adm-accent text-white border-adm-accent'
                  : 'text-adm-muted border-adm-border hover:text-adm-text hover:border-adm-text/30'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-adm-border">
              {['ID', 'Contact', 'Company', 'Scope', 'Submitted', 'Status'].map(h => (
                <th
                  key={h}
                  className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-adm-muted font-body"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((lead, i) => (
              <tr key={lead.id} className="hover:bg-white/[0.01] transition-colors">
                {/* ID */}
                <td className="px-6 py-4.5 whitespace-nowrap text-xs text-adm-muted font-body font-medium">
                  {lead.id.substring(0,8)}...
                </td>

                {/* Contact */}
                <td className="px-6 py-4.5">
                  <p className="font-body text-adm-text font-semibold">{lead.name}</p>
                  <p className="font-body text-adm-muted text-[11px] mt-0.5">{lead.email}</p>
                </td>

                {/* Company */}
                <td className="px-6 py-4.5 whitespace-nowrap">
                  <span className="font-body text-adm-text font-medium">{lead.company || 'N/A'}</span>
                </td>

                {/* Scope */}
                <td className="px-6 py-4.5 whitespace-nowrap">
                  <span className="font-body text-adm-text">{lead.scope}</span>
                </td>

                {/* Date */}
                <td className="px-6 py-4.5 whitespace-nowrap text-xs text-adm-muted font-body">
                  {new Date(lead.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium font-body border ${STATUS_STYLES[lead.status]}`}
                  >
                    {lead.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
