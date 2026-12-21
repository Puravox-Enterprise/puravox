'use client'

import { useState } from 'react'

type Lead = {
  _id:       string
  name:      string
  company:   string
  email:     string
  phone?:    string
  scope:     string
  budget?:   string
  message?:  string
  status:    'New' | 'Contacted' | 'Qualified' | 'Closed' | 'Cancelled'
  createdAt: string
}

interface LeadsManagerProps {
  initialLeads: Lead[]
}

const STATUS_STYLES: Record<Lead['status'], string> = {
  New:       'bg-adm-accent/15 text-adm-accent border-adm-accent/25',
  Contacted: 'bg-adm-amber/15 text-adm-amber border-adm-amber/25',
  Qualified: 'bg-adm-green/15 text-adm-green border-adm-green/25',
  Closed:    'bg-adm-muted/15 text-adm-muted border-adm-muted/25',
  Cancelled: 'bg-adm-red/15 text-adm-red border-adm-red/25',
}

const FILTERS: (Lead['status'] | 'All')[] = ['All', 'New', 'Contacted', 'Qualified', 'Closed', 'Cancelled']

export default function LeadsManager({ initialLeads }: LeadsManagerProps) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Lead['status'] | 'All'>('All')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  // Add Lead Modal State
  const [showAddModal, setShowAddModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCompany, setNewCompany] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newScope, setNewScope] = useState('Web Application Development')
  const [newMessage, setNewMessage] = useState('')

  // Client-side search and status filter filtering
  const filteredLeads = leads.filter(lead => {
    const matchesFilter = filter === 'All' || lead.status === filter
    const matchesSearch =
      lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.email.toLowerCase().includes(search.toLowerCase()) ||
      lead.company.toLowerCase().includes(search.toLowerCase()) ||
      lead.scope.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  // Function to handle lead status update via protected API route
  const handleStatusChange = async (id: string, newStatus: Lead['status']) => {
    setUpdatingId(id)

    const res = await fetch('/api/admin/leads', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: newStatus }),
    })

    if (!res.ok) {
      alert('Failed to update status')
      setUpdatingId(null)
      return
    }

    setLeads(prev => prev.map(l => (l._id === id ? { ...l, status: newStatus } : l)))
    setUpdatingId(null)
  }

  // Handle deleting lead via protected API route
  const handleDeleteLead = async (id: string) => {
    if (!confirm('Are you sure you want to delete this lead? This cannot be undone.')) return

    setUpdatingId(id)
    const res = await fetch('/api/admin/leads', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })

    if (!res.ok) {
      alert('Failed to delete lead')
      setUpdatingId(null)
      return
    }

    setLeads(prev => prev.filter(l => l._id !== id))
    setUpdatingId(null)
  }

  // Handle adding lead manually via protected API route
  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !newEmail.trim() || !newMessage.trim()) {
      alert('Please fill out all required fields.')
      return
    }

    const res = await fetch('/api/admin/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newName,
        company: newCompany,
        email: newEmail,
        scope: newScope,
        message: newMessage,
      }),
    })

    const body = (await res.json().catch(() => ({}))) as {
      lead?: {
        id: string
        name: string
        company: string
        email: string
        scope: string
        message: string
        status: Lead['status']
        created_at: string
      }
      error?: string
    }

    if (!res.ok || !body.lead) {
      alert(body.error || 'Failed to add lead')
      return
    }

    const data = body.lead
    const newLead: Lead = {
      _id: data.id,
      name: data.name,
      company: data.company,
      email: data.email,
      scope: data.scope,
      message: data.message,
      status: data.status,
      createdAt: data.created_at,
    }

    setLeads(prev => [newLead, ...prev])
    setShowAddModal(false)

    // Reset Form fields
    setNewName('')
    setNewCompany('')
    setNewEmail('')
    setNewMessage('')
  }

  return (
    <div className="space-y-6 max-w-[1400px] relative">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-adm-text">Leads</h1>
          <p className="text-sm text-adm-muted font-body mt-0.5">
            Manage, qualify, and track prospective client submissions.
          </p>
        </div>

        {/* Add Lead Trigger button */}
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-adm-accent text-sm font-semibold text-white font-body hover:bg-adm-accent/80 transition-colors shadow-sm self-start sm:self-auto"
        >
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Lead
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-adm-surface border border-adm-border p-4 rounded-xl">
        {/* Search */}
        <div className="relative max-w-sm w-full">
          <input
            type="text"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-adm-border bg-adm-card text-sm text-adm-text font-body placeholder-adm-muted focus:outline-none focus:border-adm-accent/50"
          />
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-adm-muted">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium font-body border transition-colors ${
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

      {/* Leads Table Card */}
      <div className="bg-adm-card border border-adm-border rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-adm-border bg-adm-surface/30">
                {['Submitted', 'Contact Name', 'Company', 'Enquiry Scope & Details', 'Status', 'Actions'].map(h => (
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
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-adm-muted font-body">
                    No leads match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredLeads.map(lead => (
                  <tr key={lead._id} className="hover:bg-white/[0.01] transition-colors">
                    {/* Date */}
                    <td className="px-6 py-4.5 whitespace-nowrap text-xs text-adm-muted font-body">
                      {new Date(lead.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-4.5 align-top">
                      <p className="font-body text-adm-text font-semibold">{lead.name}</p>
                      <p className="font-body text-adm-muted text-xs mt-0.5">{lead.email}</p>
                      {lead.phone && <p className="font-body text-adm-muted text-xs mt-0.5">{lead.phone}</p>}
                    </td>

                    {/* Company */}
                    <td className="px-6 py-4.5 whitespace-nowrap align-top">
                      <span className="font-body text-adm-text">{lead.company}</span>
                    </td>

                    {/* Scope & Msg */}
                    <td className="px-6 py-4.5 max-w-md align-top">
                      <p className="font-body text-adm-text font-medium text-xs mb-1">
                        {lead.scope} {lead.budget && <span className="text-adm-accent">({lead.budget})</span>}
                      </p>
                      {lead.message && (
                        <p className="font-body text-adm-muted text-xs whitespace-normal break-words">
                          &quot;{lead.message}&quot;
                        </p>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold font-body border ${STATUS_STYLES[lead.status]}`}
                      >
                        {lead.status}
                      </span>
                    </td>

                    {/* Action Selector */}
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <select
                          value={lead.status}
                          disabled={updatingId === lead._id}
                          onChange={(e) => handleStatusChange(lead._id, e.target.value as Lead['status'])}
                          className="bg-adm-card border border-adm-border text-xs rounded-md px-2 py-1.5 font-body text-adm-text focus:outline-none focus:border-adm-accent disabled:opacity-55 transition-colors"
                        >
                          <option value="New">Set New</option>
                          <option value="Contacted">Set Contacted</option>
                          <option value="Qualified">Set Qualified</option>
                          <option value="Closed">Set Closed</option>
                          <option value="Cancelled">Set Cancelled</option>
                        </select>
                        
                        <button
                          onClick={() => handleDeleteLead(lead._id)}
                          disabled={updatingId === lead._id}
                          className="p-1.5 text-adm-muted hover:text-adm-red hover:bg-adm-red/10 rounded-md transition-colors disabled:opacity-50"
                          title="Delete Lead"
                        >
                          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Lead Modal Overlay */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-adm-card border border-adm-border rounded-xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-4 border-b border-adm-border flex items-center justify-between">
              <h3 className="font-display font-bold text-adm-text text-base">Add New Sales Lead</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-adm-muted hover:text-adm-text p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddLead} className="p-6 space-y-4 font-body text-sm">
              <div className="grid grid-cols-2 gap-4">
                {/* Contact Name */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                  />
                </div>

                {/* Company */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Jio Technologies"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                  />
                </div>
              </div>

              <div>
                {/* Email */}
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. rahul.sharma@jio.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                />
              </div>

              <div>
                {/* Scope */}
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                  Enquiry Scope
                </label>
                <select
                  value={newScope}
                  onChange={(e) => setNewScope(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none"
                >
                  <option value="Web Application Development">Web Development</option>
                  <option value="Mobile Application Development">Mobile Development</option>
                  <option value="SaaS Platform Architecture">SaaS Architecture</option>
                  <option value="API & Backend Systems">Backend Systems</option>
                  <option value="UI/UX Design & Prototyping">UI/UX Design</option>
                  <option value="DevOps & Cloud Infrastructure">Cloud & DevOps</option>
                </select>
              </div>

              <div>
                {/* Message */}
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-adm-muted mb-1">
                  Enquiry Message *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Scoping requirements detail..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-adm-border bg-adm-card text-adm-text focus:outline-none focus:border-adm-accent/50"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-adm-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs border border-adm-border rounded-md font-semibold hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs bg-adm-accent text-white font-semibold rounded-md hover:bg-adm-accent/80 transition-colors shadow-sm"
                >
                  Add Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
