'use client'

import { useState, useTransition, useMemo } from 'react'
import type { UserRole } from '@/types/database'
import {
  toggleUserStatusAction,
  deleteUserAction,
} from '@/lib/admin/actions'
import { EditUserModal } from './EditUserModal'
import { CreateUserModal } from './CreateUserModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import {
  Search,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  X,
  Check,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Shield,
  Phone,
  Filter,
  RefreshCw,
  Calendar,
  UserPlus,
  Users,
} from 'lucide-react'

export interface ProfileItem {
  id: string
  full_name: string
  phone_number: string | null
  role: UserRole
  created_at: string
  is_active?: boolean
}

interface UsersTableProps {
  initialUsers: ProfileItem[]
  currentAdminId: string
}

const ITEMS_PER_PAGE = 20

export function UsersTable({ initialUsers, currentAdminId }: UsersTableProps) {
  const [users, setUsers] = useState<ProfileItem[]>(() =>
    initialUsers.map((u) => ({
      ...u,
      is_active: u.is_active ?? true,
    }))
  )

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Status message
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Modal States
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<ProfileItem | null>(null)
  const [deletingUser, setDeletingUser] = useState<ProfileItem | null>(null)
  const [togglingUser, setTogglingUser] = useState<ProfileItem | null>(null)

  const [isPending, startTransition] = useTransition()

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        u.full_name.toLowerCase().includes(q) ||
        (u.phone_number && u.phone_number.includes(q))

      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter

      const isActive = u.is_active ?? true
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && isActive) ||
        (statusFilter === 'INACTIVE' && !isActive)

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  // Pagination Calculations (20 per page)
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedUsers = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredUsers, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  const handleRoleFilterChange = (val: string) => {
    setRoleFilter(val)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (val: string) => {
    setStatusFilter(val)
    setCurrentPage(1)
  }

  // Handle Create User Success callback
  const handleCreateSuccess = (newUser: ProfileItem) => {
    setUsers((prev) => [newUser, ...prev])
    setStatusMessage({
      type: 'success',
      text: `Pengguna ${newUser.full_name} (${newUser.role}) berhasil ditambahkan ke dalam sistem.`,
    })
  }

  // Handle Edit Success callback from EditUserModal
  const handleEditSuccess = (updated: {
    fullName: string
    phoneNumber: string | null
    role: UserRole
  }) => {
    if (!editingUser) return
    setUsers((prev) =>
      prev.map((item) =>
        item.id === editingUser.id
          ? {
              ...item,
              full_name: updated.fullName,
              phone_number: updated.phoneNumber,
              role: updated.role,
            }
          : item
      )
    )
    setStatusMessage({
      type: 'success',
      text: `Data pengguna ${updated.fullName} berhasil diperbarui.`,
    })
  }

  // Handle Toggle Status (Activate / Deactivate)
  const handleConfirmToggleStatus = () => {
    if (!togglingUser) return

    const newStatus = !(togglingUser.is_active ?? true)
    setStatusMessage(null)

    startTransition(async () => {
      try {
        const res = await toggleUserStatusAction(togglingUser.id, newStatus)
        if (res.success) {
          setUsers((prev) =>
            prev.map((item) =>
              item.id === togglingUser.id ? { ...item, is_active: newStatus } : item
            )
          )
          setStatusMessage({ type: 'success', text: res.message })
          setTogglingUser(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Terjadi kesalahan.',
        })
      }
    })
  }

  // Handle Delete User
  const handleConfirmDelete = () => {
    if (!deletingUser) return

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await deleteUserAction(deletingUser.id)
        if (res.success) {
          setUsers((prev) => prev.filter((item) => item.id !== deletingUser.id))
          setStatusMessage({ type: 'success', text: res.message })
          setDeletingUser(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Terjadi kesalahan.',
        })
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
        return 'bg-blue-50 text-cetiya-blue border-blue-200'
      default:
        return 'bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30'
    }
  }

  return (
    <div className="space-y-6 font-sans">
      {/* ============================================================================== */}
      {/* Page Header with Top-Right Action Button */}
      {/* ============================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold tracking-wide uppercase border border-purple-200">
            <Users className="w-3.5 h-3.5" />
            Administrasi Pengguna
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Manajemen Pengguna & Role
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola hak akses pengguna, angkat pengurus (Muda-mudi, Bendahara, Admin), dan pantau daftar umat terdaftar.
          </p>
        </div>

        {/* Top-Right "Tambah Pengguna" Action Button */}
        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md border border-cetiya-blue-light/30 transition-all cursor-pointer group"
          >
            <UserPlus className="w-4 h-4 text-aryavamsa-gold-light group-hover:scale-110 transition-transform" />
            <span>Tambah Pengguna</span>
          </button>
        </div>
      </div>

      {/* Alert Notification */}
      {statusMessage && (
        <div
          className={`p-3.5 sm:p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 animate-in fade-in shadow-xs ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusMessage.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-semibold leading-relaxed">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs opacity-60 hover:opacity-100 p-1 rounded-lg hover:bg-black/5 cursor-pointer shrink-0"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Controls Bar: Responsive Search & Filtering Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-2xl border border-border-subtle shadow-xs">
        {/* Search Bar with Icon */}
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 text-aryavamsa-gold-dark absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama lengkap atau telepon..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
          />
          {search && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-foreground cursor-pointer p-1"
              aria-label="Hapus kata kunci pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5">
          {/* Role Filter */}
          <div className="flex-1 sm:flex-initial flex items-center gap-1.5 bg-surface-muted/40 border border-border-subtle rounded-xl px-2.5 py-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-aryavamsa-gold-dark shrink-0" />
            <span className="text-[11px] font-semibold text-buddha-bronze/70 whitespace-nowrap">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => handleRoleFilterChange(e.target.value)}
              className="w-full sm:w-auto bg-transparent text-xs text-foreground font-semibold focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL">Semua Role</option>
              <option value="USER">USER (Umat)</option>
              <option value="MUDA_MUDI">MUDA_MUDI</option>
              <option value="BENDAHARA">BENDAHARA</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex-1 sm:flex-initial flex items-center gap-1.5 bg-surface-muted/40 border border-border-subtle rounded-xl px-2.5 py-2 text-xs">
            <span className="text-[11px] font-semibold text-buddha-bronze/70 whitespace-nowrap">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="w-full sm:w-auto bg-transparent text-xs text-foreground font-semibold focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL">Semua</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Nonaktif</option>
            </select>
          </div>

          {/* Reset Filters button if any filter active */}
          {(search || roleFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setRoleFilter('ALL')
                setStatusFilter('ALL')
                setCurrentPage(1)
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs text-zinc-500 hover:text-rose-600 rounded-xl hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer shrink-0"
              title="Reset Filter"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Container */}
      <div className="rounded-2xl border border-border-subtle bg-surface shadow-xs overflow-hidden">
        {/* ============================================================================== */}
        {/* DESKTOP & TABLET VIEW (md and up): Tabular Display */}
        {/* ============================================================================== */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-muted/70 border-b border-border-subtle text-foreground/75 uppercase tracking-wider text-[10px] font-semibold">
              <tr>
                <th className="py-3.5 px-4 text-center w-12">No.</th>
                <th className="py-3.5 px-5">Pengguna</th>
                <th className="py-3.5 px-4">Kontak / Telepon</th>
                <th className="py-3.5 px-4">Tanggal Daftar</th>
                <th className="py-3.5 px-4">Role Akses</th>
                <th className="py-3.5 px-4">Status Akun</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-sans">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-zinc-400">
                    <UserX className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground/70">
                      Tidak ditemukan pengguna yang sesuai.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Coba sesuaikan kata kunci pencarian atau reset filter role/status.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((item, index) => {
                  const isSelf = item.id === currentAdminId
                  const isActive = item.is_active ?? true
                  const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-surface-muted/30 transition-colors"
                    >
                      {/* Row Number */}
                      <td className="py-3.5 px-4 text-center text-foreground/60 font-medium text-xs">
                        {rowNumber}
                      </td>

                      {/* Name & Initial Avatar */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-aryavamsa-gold-pale border border-aryavamsa-gold/30 flex items-center justify-center text-buddha-bronze font-bold text-xs shrink-0 shadow-2xs">
                            {item.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-foreground text-sm block">
                              {item.full_name}
                            </span>
                            {isSelf && (
                              <span className="inline-block text-[10px] text-aryavamsa-gold-dark bg-aryavamsa-gold-pale px-2 py-0.5 rounded-full font-bold border border-aryavamsa-gold/30 mt-0.5">
                                Akun Anda
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 text-foreground/80 font-mono text-[11px]">
                        {item.phone_number ? (
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-zinc-400" />
                            {item.phone_number}
                          </span>
                        ) : (
                          <span className="text-zinc-400 italic">Tidak terisi</span>
                        )}
                      </td>

                      {/* Created At */}
                      <td className="py-3.5 px-4 text-foreground/70">
                        {new Date(item.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      {/* Role Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${getRoleBadge(
                            item.role
                          )}`}
                        >
                          <Shield className="w-3 h-3" />
                          {item.role}
                        </span>
                      </td>

                      {/* Status Badge (Active/Inactive) */}
                      <td className="py-3.5 px-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-600 border border-zinc-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                            Nonaktif
                          </span>
                        )}
                      </td>

                      {/* Action Icons Bar */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {/* 1. Edit Action (Pencil Icon) */}
                          <button
                            type="button"
                            onClick={() => setEditingUser(item)}
                            className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                            title="Edit Data & Role Pengguna"
                            aria-label={`Edit ${item.full_name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* 2. Activate / Deactivate Action Icon */}
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setTogglingUser(item)}
                            className={`p-1.5 rounded-lg border border-transparent transition-all cursor-pointer shadow-2xs ${
                              isSelf
                                ? 'opacity-30 cursor-not-allowed'
                                : isActive
                                ? 'text-amber-700 hover:text-amber-800 hover:bg-amber-50 hover:border-amber-200'
                                : 'text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 hover:border-emerald-200'
                            }`}
                            title={
                              isSelf
                                ? 'Tidak dapat mengubah status akun sendiri'
                                : isActive
                                ? 'Nonaktifkan Akun'
                                : 'Aktifkan Akun'
                            }
                            aria-label={
                              isActive
                                ? `Nonaktifkan akun ${item.full_name}`
                                : `Aktifkan akun ${item.full_name}`
                            }
                          >
                            {isActive ? (
                              <UserX className="w-4 h-4" />
                            ) : (
                              <UserCheck className="w-4 h-4" />
                            )}
                          </button>

                          {/* 3. Delete Action Icon (Trash2) */}
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setDeletingUser(item)}
                            className={`p-1.5 rounded-lg border border-transparent transition-all cursor-pointer shadow-2xs ${
                              isSelf
                                ? 'opacity-30 cursor-not-allowed text-zinc-300'
                                : 'text-rose-600 hover:text-rose-700 hover:bg-rose-50 hover:border-rose-200'
                            }`}
                            title={
                              isSelf
                                ? 'Tidak dapat menghapus akun sendiri'
                                : 'Hapus Akun Pengguna'
                            }
                            aria-label={`Hapus ${item.full_name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ============================================================================== */}
        {/* MOBILE VIEW (Screens < md): Responsive Card List */}
        {/* ============================================================================== */}
        <div className="block md:hidden divide-y divide-border-subtle font-sans">
          {paginatedUsers.length === 0 ? (
            <div className="py-12 px-4 text-center text-zinc-400">
              <UserX className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/70">
                Tidak ditemukan pengguna yang sesuai.
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Coba sesuaikan kata kunci pencarian atau reset filter.
              </p>
            </div>
          ) : (
            paginatedUsers.map((item, index) => {
              const isSelf = item.id === currentAdminId
              const isActive = item.is_active ?? true
              const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1

              return (
                <div key={item.id} className="p-4 space-y-3 hover:bg-surface-muted/20 transition-colors">
                  {/* Row 1: Number, Avatar, Name & Action Icons */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-[11px] font-bold text-foreground/50 text-center shrink-0">
                        #{rowNumber}
                      </span>
                      <div className="w-9 h-9 rounded-full bg-aryavamsa-gold-pale border border-aryavamsa-gold/30 flex items-center justify-center text-buddha-bronze font-bold text-xs shrink-0 shadow-2xs">
                        {item.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-foreground text-sm block truncate">
                          {item.full_name}
                        </span>
                        {isSelf && (
                          <span className="inline-block text-[10px] text-aryavamsa-gold-dark bg-aryavamsa-gold-pale px-1.5 py-0.2 rounded font-bold border border-aryavamsa-gold/30">
                            Akun Anda
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons for Mobile with comfortable tap area */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingUser(item)}
                        className="p-2 rounded-lg text-foreground/70 hover:text-cetiya-blue bg-surface-muted/50 border border-border-subtle transition-all cursor-pointer"
                        title="Edit Data & Role Pengguna"
                        aria-label={`Edit ${item.full_name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => setTogglingUser(item)}
                        className={`p-2 rounded-lg border transition-all cursor-pointer ${
                          isSelf
                            ? 'opacity-30 cursor-not-allowed border-border-subtle bg-surface-muted/40'
                            : isActive
                            ? 'text-amber-700 bg-amber-50/80 border-amber-200'
                            : 'text-emerald-700 bg-emerald-50/80 border-emerald-200'
                        }`}
                        title={
                          isSelf
                            ? 'Tidak dapat mengubah status akun sendiri'
                            : isActive
                            ? 'Nonaktifkan Akun'
                            : 'Aktifkan Akun'
                        }
                        aria-label={
                          isActive
                            ? `Nonaktifkan akun ${item.full_name}`
                            : `Aktifkan akun ${item.full_name}`
                        }
                      >
                        {isActive ? (
                          <UserX className="w-3.5 h-3.5" />
                        ) : (
                          <UserCheck className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => setDeletingUser(item)}
                        className={`p-2 rounded-lg border transition-all cursor-pointer ${
                          isSelf
                            ? 'opacity-30 cursor-not-allowed border-border-subtle bg-surface-muted/40 text-zinc-300'
                            : 'text-rose-600 bg-rose-50/80 border-rose-200'
                        }`}
                        title={
                          isSelf
                            ? 'Tidak dapat menghapus akun sendiri'
                            : 'Hapus Akun Pengguna'
                        }
                        aria-label={`Hapus ${item.full_name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Badges (Role & Status) */}
                  <div className="flex items-center gap-2 pl-7 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${getRoleBadge(
                        item.role
                      )}`}
                    >
                      <Shield className="w-3 h-3" />
                      {item.role}
                    </span>

                    {isActive ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-600 border border-zinc-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                        Nonaktif
                      </span>
                    )}
                  </div>

                  {/* Row 3: Phone & Created Date */}
                  <div className="flex items-center justify-between text-[11px] text-foreground/70 pl-7 pt-1 border-t border-border-subtle/50">
                    <div className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-zinc-400" />
                      {item.phone_number ? (
                        <a
                          href={`tel:${item.phone_number}`}
                          className="hover:text-cetiya-blue hover:underline font-mono"
                        >
                          {item.phone_number}
                        </a>
                      ) : (
                        <span className="text-zinc-400 italic">Tidak terisi</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-zinc-400">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {new Date(item.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ============================================================================== */}
        {/* Responsive Pagination Bar (Max 20 Users per Page) */}
        {/* ============================================================================== */}
        <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
          <div className="text-xs text-foreground/70 text-center sm:text-left">
            {filteredUsers.length === 0 ? (
              <span>0 pengguna</span>
            ) : (
              <span>
                <strong className="text-foreground font-semibold">
                  {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredUsers.length)}
                </strong>{' '}
                dari{' '}
                <strong className="text-foreground font-semibold">{filteredUsers.length}</strong>{' '}
                pengguna
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg border border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs"
              title="Halaman Sebelumnya"
              aria-label="Halaman Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Page indicator pills (responsive scrollable if many pages) */}
            <div className="flex items-center gap-1 max-w-[200px] sm:max-w-none overflow-x-auto py-0.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 sm:w-7 sm:h-7 rounded-lg text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                    pageNum === safeCurrentPage
                      ? 'bg-cetiya-blue text-white shadow-xs'
                      : 'text-foreground/70 hover:bg-surface-muted'
                  }`}
                  aria-label={`Halaman ${pageNum}`}
                >
                  {pageNum}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg border border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs"
              title="Halaman Selanjutnya"
              aria-label="Halaman Selanjutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 1: TAMBAH PENGGUNA BARU */}
      {/* ============================================================================== */}
      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handleCreateSuccess}
        onError={(errMsg) => setStatusMessage({ type: 'error', text: errMsg })}
      />

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 2: EDIT PENGGUNA & ROLE */}
      {/* ============================================================================== */}
      <EditUserModal
        isOpen={!!editingUser}
        user={editingUser}
        isSelf={editingUser?.id === currentAdminId}
        onClose={() => setEditingUser(null)}
        onSuccess={handleEditSuccess}
        onError={(errMsg) => setStatusMessage({ type: 'error', text: errMsg })}
      />

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 3: KONFIRMASI AKTIVASI / DEAKTIVASI STATUS */}
      {/* ============================================================================== */}
      {togglingUser && (
        <ConfirmModal
          isOpen={!!togglingUser}
          onClose={() => setTogglingUser(null)}
          onConfirm={handleConfirmToggleStatus}
          isLoading={isPending}
          variant={togglingUser.is_active ?? true ? 'warning' : 'success'}
          title={
            togglingUser.is_active ?? true
              ? 'Nonaktifkan Akun Pengguna?'
              : 'Aktifkan Akun Pengguna?'
          }
          icon={
            togglingUser.is_active ?? true ? (
              <UserX className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <UserCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            )
          }
          message={
            <span>
              Apakah Anda yakin ingin{' '}
              <strong>
                {togglingUser.is_active ?? true ? 'menonaktifkan' : 'mengaktifkan'}
              </strong>{' '}
              akun <strong>{togglingUser.full_name}</strong>?
            </span>
          }
          confirmText={
            togglingUser.is_active ?? true ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan'
          }
        />
      )}

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 4: KONFIRMASI HAPUS PENGGUNA */}
      {/* ============================================================================== */}
      {deletingUser && (
        <ConfirmModal
          isOpen={!!deletingUser}
          onClose={() => setDeletingUser(null)}
          onConfirm={handleConfirmDelete}
          isLoading={isPending}
          variant="danger"
          title="Hapus Akun Pengguna?"
          message={
            <span>
              Tindakan ini akan menghapus data profil{' '}
              <strong>{deletingUser.full_name}</strong>. Data riwayat audit log akan tetap disimpan untuk integritas sistem.
            </span>
          }
          confirmText="Ya, Hapus"
        />
      )}
    </div>
  )
}
