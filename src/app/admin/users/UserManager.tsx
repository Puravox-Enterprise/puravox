'use client'

import { useState } from 'react'

type UserRecord = {
  id: string
  firebase_uid: string
  email: string
  role: 'admin' | 'user'
  created_at: string
}

interface UserManagerProps {
  initialUsers: UserRecord[]
}

export default function UserManager({ initialUsers }: UserManagerProps) {
  const [users, setUsers] = useState<UserRecord[]>(initialUsers)
  const [search, setSearch] = useState('')

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase()) || 
    u.role.toLowerCase().includes(search.toLowerCase())
  )


  const handleDeleteUser = async (firebaseUid: string, email: string) => {
    if (!confirm(`Are you sure you want to delete user ${email}? Note: This only deletes them from the database, not Firebase Auth. You must delete from Firebase console to fully revoke access.`)) {
      return
    }

    const res = await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firebaseUid }),
    })

    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string }
      alert(body.error || 'Failed to delete user record.')
      return
    }

    setUsers(prev => prev.filter(u => u.firebase_uid !== firebaseUid))
  }

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-adm-text">User Management</h1>
          <p className="text-sm text-adm-muted font-body mt-0.5">
            Manage admin access and view client accounts. Note: New users must be created manually in Firebase Console.
          </p>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-adm-surface border border-adm-border p-4 rounded-xl">
        <div className="relative max-w-sm w-full">
          <input
            type="text"
            placeholder="Search by email or role..."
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
      </div>

      {/* Table */}
      <div className="bg-adm-card border border-adm-border rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-adm-border bg-adm-surface/30">
                {['Joined', 'Email', 'Role', 'UID', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-3.5 text-[11px] font-medium uppercase tracking-widest text-adm-muted font-body">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-adm-border/40">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-adm-muted font-body">
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="px-6 py-4.5 whitespace-nowrap text-xs text-adm-muted font-body">
                      {new Date(user.created_at).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-6 py-4.5 font-body font-semibold text-adm-text">
                      {user.email}
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold font-body border ${
                        user.role === 'admin' 
                          ? 'bg-adm-accent/15 text-adm-accent border-adm-accent/25' 
                          : 'bg-adm-muted/15 text-adm-muted border-adm-muted/25'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 font-mono text-[10px] text-adm-muted">
                      {user.firebase_uid}
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      <button
                        onClick={() => handleDeleteUser(user.firebase_uid, user.email)}
                        className="p-1.5 text-adm-muted hover:text-adm-red hover:bg-adm-red/10 rounded-md transition-colors"
                        title="Delete User Record"
                      >
                        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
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
