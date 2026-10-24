'use client'

import { useState, useTransition } from 'react'
import type { UserRole } from '@/types/database'
import { updateUserRoleAction } from '@/lib/admin/actions'
import { Search, Shield, User, Loader2, Check, AlertCircle } from 'lucide-react'

interface ProfileItem {
  id: string
  full_name: string
  phone_number: string | null
  role: UserRole
  created_at: string
}

interface UsersTableProps {
  initialUsers: ProfileItem[]
  currentAdminId: string
}

export function UsersTable({ initialUsers, currentAdminId }: UsersTableProps) {
  const [users, setUsers] = useState<ProfileItem[]>(initialUsers)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('ALL')
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)

  const roles: UserRole[] = ['USER', 'MUDA_MUDI', 'BENDAHARA', 'ADMIN']

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (u.phone_number && u.phone_number.includes(search))
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter
    return matchesSearch && matchesRole
  })

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    setStatusMessage(null)
    setUpdatingUserId(userId)

    startTransition(async () => {
      try {
        const res = await updateUserRoleAction(userId, newRole)
        if (res.success) {
          setUsers((prev) =>
            prev.map((item) => (item.id === userId ? { ...item, role: newRole } : item))
          )
          setStatusMessage({ type: 'success', text: res.message })
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Terjadi kesalahan.',
        })
      } finally {
        setUpdatingUserId(null)
      }
    })
  }

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'ADMIN':
        return 'bg-purple-50 text-purple-700 border-purple-200'
      case 'BENDAHARA':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'MUDA_MUDI':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      default:
        return 'bg-amber-50 text-amber-800 border-amber-200'
    }
  }

  return (
    <div className="space-y-5 font-sans">
      {/* Alert Notification */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 animate-in fade-in ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Controls Bar: Search & Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface p-4 rounded-2xl border border-border-subtle shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama atau telepon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border-subtle bg-surface-muted/50 text-xs text-foreground placeholder:text-zinc-400 focus:outline-none focus:border-aryavamsa-gold"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-zinc-500 whitespace-nowrap">Filter Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border-subtle bg-surface text-xs text-foreground focus:outline-none focus:border-aryavamsa-gold cursor-pointer"
          >
            <option value="ALL">Semua Role</option>
            <option value="USER">USER (Umat)</option>
            <option value="MUDA_MUDI">MUDA_MUDI</option>
            <option value="BENDAHARA">BENDAHARA</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-border-subtle bg-surface shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-muted border-b border-border-subtle text-foreground/70 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-5">Pengguna</th>
                <th className="py-3.5 px-4">Kontak / Telepon</th>
                <th className="py-3.5 px-4">Terdaftar Sejak</th>
                <th className="py-3.5 px-4">Role Saat Ini</th>
                <th className="py-3.5 px-5 text-right">Ubah Hak Akses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-zinc-400">
                    Tidak ditemukan pengguna yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((item) => {
                  const isSelf = item.id === currentAdminId
                  const isUpdating = updatingUserId === item.id && isPending

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-surface-muted/40 transition-colors"
                    >
                      {/* Name & Avatar */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-aryavamsa-gold-pale border border-aryavamsa-gold/30 flex items-center justify-center text-buddha-bronze font-bold text-xs shrink-0">
                            {item.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-foreground text-sm block">
                              {item.full_name}
                            </span>
                            {isSelf && (
                              <span className="text-[10px] text-amber-700 bg-amber-100/60 px-1.5 py-0.5 rounded font-medium">
                                Akun Anda
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-4 px-4 text-zinc-600">
                        {item.phone_number || '-'}
                      </td>

                      {/* Created At */}
                      <td className="py-4 px-4 text-zinc-500">
                        {new Date(item.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      {/* Current Role Badge */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${getRoleBadge(
                            item.role
                          )}`}
                        >
                          {item.role}
                        </span>
                      </td>

                      {/* Role Selector Action */}
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {isUpdating && <Loader2 className="w-3.5 h-3.5 animate-spin text-aryavamsa-gold" />}
                          <select
                            disabled={isUpdating}
                            value={item.role}
                            onChange={(e) => handleRoleChange(item.id, e.target.value as UserRole)}
                            className="text-xs px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface text-foreground font-medium focus:outline-none focus:border-aryavamsa-gold disabled:opacity-50 cursor-pointer shadow-2xs"
                          >
                            {roles.map((r) => (
                              <option key={r} value={r}>
                                {r} {isSelf && r !== 'ADMIN' ? '(Dilarang)' : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
