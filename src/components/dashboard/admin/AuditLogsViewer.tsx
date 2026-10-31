'use client'

import { useState, useTransition, useMemo } from 'react'
import type { EnrichedAuditLogRow } from '@/lib/admin/actions'
import { cleanupExpiredAuditLogsAction } from '@/lib/admin/actions'
import { Modal } from '@/components/ui/Modal'
import {
  History,
  Search,
  Shield,
  Eye,
  X,
  Clock,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Check,
  Copy,
  AlertCircle,
  Trash2,
  User,
  Filter,
  Calendar,
  Sparkles,
} from 'lucide-react'

interface AuditLogsViewerProps {
  initialLogs: EnrichedAuditLogRow[]
}

const ITEMS_PER_PAGE = 20

export function AuditLogsViewer({ initialLogs }: AuditLogsViewerProps) {
  const [logs, setLogs] = useState<EnrichedAuditLogRow[]>(initialLogs)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'ROLE' | 'FINANCE' | 'CONTENT' | 'SYSTEM'>('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedLog, setSelectedLog] = useState<EnrichedAuditLogRow | null>(null)
  const [copiedJson, setCopiedJson] = useState(false)

  // Status message for manual or automatic retention cleanup
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const [isPending, startTransition] = useTransition()

  // Filtered logs based on search query & category filter
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const q = search.toLowerCase().trim()
      const actorName = log.actor?.full_name?.toLowerCase() || ''
      const actionName = log.action.toLowerCase()
      const resourceType = log.resource_type.toLowerCase()
      const resourceId = log.resource_id?.toLowerCase() || ''

      const matchesSearch =
        !q ||
        actionName.includes(q) ||
        resourceType.includes(q) ||
        resourceId.includes(q) ||
        actorName.includes(q)

      let matchesCategory = true
      if (categoryFilter === 'ROLE') {
        matchesCategory = actionName.includes('ROLE') || actionName.includes('USER')
      } else if (categoryFilter === 'FINANCE') {
        matchesCategory =
          actionName.includes('VERIFY') ||
          actionName.includes('APPROVED') ||
          actionName.includes('REJECT') ||
          actionName.includes('DONATION') ||
          actionName.includes('PAYMENT') ||
          actionName.includes('CAMPAIGN') ||
          actionName.includes('FINANCIAL') ||
          actionName.includes('INCOME') ||
          actionName.includes('EXPENSE') ||
          resourceType.includes('donation') ||
          resourceType.includes('financial')
      } else if (categoryFilter === 'CONTENT') {
        matchesCategory =
          actionName.includes('EVENT') ||
          actionName.includes('POST') ||
          actionName.includes('GALLERY') ||
          resourceType.includes('event') ||
          resourceType.includes('post') ||
          resourceType.includes('gall')
      } else if (categoryFilter === 'SYSTEM') {
        matchesCategory =
          actionName.includes('SETTING') ||
          actionName.includes('CONFIG') ||
          actionName.includes('BATCH')
      }

      return matchesSearch && matchesCategory
    })
  }, [logs, search, categoryFilter])

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedLogs = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredLogs.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredLogs, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  const handleCategoryChange = (cat: 'ALL' | 'ROLE' | 'FINANCE' | 'CONTENT' | 'SYSTEM') => {
    setCategoryFilter(cat)
    setCurrentPage(1)
  }

  // Handle Manual Execution of Retention Auto-Drop
  const handleTriggerRetentionCleanup = () => {
    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await cleanupExpiredAuditLogsAction()
        if (res.success) {
          // Remove any logs older than 30 days from local state
          const oneMonthAgo = new Date()
          oneMonthAgo.setDate(oneMonthAgo.getDate() - 30)

          setLogs((prev) =>
            prev.filter((l) => new Date(l.created_at) >= oneMonthAgo)
          )
          setStatusMessage({
            type: 'success',
            text: res.message,
          })
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal menjalankan pembersihan log.',
        })
      }
    })
  }

  const handleCopyJson = (payload: any) => {
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2))
    setCopiedJson(true)
    setTimeout(() => setCopiedJson(false), 2000)
  }

  const getActionBadge = (action: string) => {
    if (action.includes('ROLE')) {
      return {
        style: 'bg-purple-50 text-purple-700 border-purple-200',
        label: action,
      }
    }
    if (action.includes('VERIFY') || action.includes('APPROVED')) {
      return {
        style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        label: action,
      }
    }
    if (action.includes('REJECT') || action.includes('DELETE')) {
      return {
        style: 'bg-rose-50 text-rose-700 border-rose-200',
        label: action,
      }
    }
    if (action.includes('CAMPAIGN') || action.includes('PAYMENT')) {
      return {
        style: 'bg-amber-50 text-amber-800 border-amber-200',
        label: action,
      }
    }
    if (action.includes('SETTING')) {
      return {
        style: 'bg-blue-50 text-cetiya-blue border-blue-200',
        label: action,
      }
    }
    if (action.includes('INCOME') || action.includes('EXPENSE') || action.includes('FINANCIAL')) {
      return {
        style: action.includes('EXPENSE')
          ? 'bg-rose-50 text-rose-700 border-rose-200'
          : 'bg-emerald-50 text-emerald-800 border-emerald-200',
        label: action,
      }
    }
    if (action.includes('EVENT')) {
      return {
        style: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        label: action,
      }
    }
    if (action.includes('POST')) {
      return {
        style: 'bg-sky-50 text-sky-700 border-sky-200',
        label: action,
      }
    }
    if (action.includes('GALLERY')) {
      return {
        style: 'bg-teal-50 text-teal-800 border-teal-200',
        label: action,
      }
    }
    return {
      style: 'bg-zinc-100 text-zinc-700 border-zinc-200',
      label: action,
    }
  }

  return (
    <div className="space-y-6 font-sans">
      {/* ============================================================================== */}
      {/* 1. Retention & Auto-Drop Notice Banner */}
      {/* ============================================================================== */}
      <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 shrink-0 mt-0.5">
            <Calendar className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-cetiya-blue-dark">
                Kebijakan Retensi 1 Bulan (Auto-Drop Aktif)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                Sistem Otomatis
              </span>
            </div>
            <p className="text-xs text-foreground/75 leading-relaxed">
              Seluruh riwayat audit log yang telah berusia <strong>lebih dari 30 hari (1 bulan)</strong> otomatis dihapus dari database secara periodik untuk menjaga performa optimal dan kapasitas penyimpanan.
            </p>
          </div>
        </div>

        {/* Manual Cleanup Trigger Button */}
        <button
          type="button"
          disabled={isPending}
          onClick={handleTriggerRetentionCleanup}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-muted/60 hover:bg-surface-muted border border-border-subtle text-xs font-medium text-foreground hover:text-rose-600 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          title="Eksekusi pembersihan log yang berusia lebih dari 30 hari"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isPending ? 'animate-spin text-cetiya-blue' : 'text-zinc-500'}`} />
          <span>{isPending ? 'Membersihkan...' : 'Jalankan Auto-Drop'}</span>
        </button>
      </div>

      {/* Alert Notification */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 animate-in fade-in shadow-xs ${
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

      {/* ============================================================================== */}
      {/* 2. Controls Bar: Search & Category Filters */}
      {/* ============================================================================== */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-2xl border border-border-subtle shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 text-aryavamsa-gold-dark absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari tindakan, resource, atau nama pelaku..."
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

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {[
            { id: 'ALL', label: 'Semua Log' },
            { id: 'ROLE', label: 'Otorisasi & User' },
            { id: 'FINANCE', label: 'Donasi & Rekening' },
            { id: 'CONTENT', label: 'Manajemen Konten' },
            { id: 'SYSTEM', label: 'Pengaturan Sistem' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleCategoryChange(tab.id as 'ALL' | 'ROLE' | 'FINANCE' | 'CONTENT' | 'SYSTEM')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-cetiya-blue text-white shadow-xs'
                  : 'bg-surface-muted/40 hover:bg-surface-muted text-foreground/75 border border-border-subtle'
              }`}
            >
              {tab.label}
            </button>
          ))}

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setCategoryFilter('ALL')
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

      {/* ============================================================================== */}
      {/* 3. Main Table Container */}
      {/* ============================================================================== */}
      <div className="rounded-2xl border border-border-subtle bg-surface shadow-xs overflow-hidden">
        {/* ============================================================================== */}
        {/* DESKTOP & TABLET VIEW (md and up): Tabular Display */}
        {/* ============================================================================== */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-muted/70 border-b border-border-subtle text-foreground/75 uppercase tracking-wider text-[10px] font-semibold">
              <tr>
                <th className="py-3.5 px-4 text-center w-12">No.</th>
                <th className="py-3.5 px-5">Waktu (WIB)</th>
                <th className="py-3.5 px-4">Tindakan / Aksi</th>
                <th className="py-3.5 px-5">Resource Target</th>
                <th className="py-3.5 px-5">Pelaku Tindakan</th>
                <th className="py-3.5 px-5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-sans">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-zinc-400">
                    <History className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground/70">
                      Tidak ditemukan riwayat audit log yang sesuai.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Riwayat aktivitas otomatis tersimpan saat terjadi perubahan administratif.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log, index) => {
                  const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
                  const badge = getActionBadge(log.action)
                  const dateFormatted = new Date(log.created_at).toLocaleString('id-ID', {
                    dateStyle: 'medium',
                    timeStyle: 'medium',
                  })

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-surface-muted/30 transition-colors"
                    >
                      {/* Row Number */}
                      <td className="py-3.5 px-4 text-center text-foreground/60 font-medium text-xs">
                        {rowNumber}
                      </td>

                      {/* Timestamp */}
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-foreground/80 font-medium">
                          <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>{dateFormatted}</span>
                        </div>
                      </td>

                      {/* Action Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider font-mono ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      {/* Resource Target */}
                      <td className="py-3.5 px-5">
                        <div className="space-y-0.5">
                          <span className="font-mono text-xs font-semibold text-cetiya-blue-dark block">
                            {log.resource_type}
                          </span>
                          {log.resource_id && (
                            <span className="text-[11px] text-zinc-400 font-mono block truncate max-w-[140px]" title={log.resource_id}>
                              #{log.resource_id.substring(0, 10)}...
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actor Information */}
                      <td className="py-3.5 px-5">
                        <div className="space-y-0.5">
                          <span className="font-medium text-foreground text-xs block">
                            {log.actor?.full_name || (log.actor_id ? 'Pengguna Terdaftar' : 'SISTEM')}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {log.actor?.role && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-zinc-100 text-zinc-600 border border-zinc-200">
                                {log.actor.role}
                              </span>
                            )}
                            {log.actor_id && (
                              <span className="text-[10px] text-zinc-400 font-mono">
                                ({log.actor_id.substring(0, 8)})
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Detail Inspect Action */}
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-muted hover:bg-surface border border-border-subtle text-foreground/80 hover:text-cetiya-blue transition-colors cursor-pointer shadow-2xs"
                          title="Inspeksi Detail Payload"
                        >
                          <Eye className="w-3.5 h-3.5 text-zinc-500" />
                          <span>Detail</span>
                        </button>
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
          {paginatedLogs.length === 0 ? (
            <div className="py-12 px-4 text-center text-zinc-400">
              <History className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/70">
                Tidak ditemukan riwayat audit log yang sesuai.
              </p>
            </div>
          ) : (
            paginatedLogs.map((log, index) => {
              const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
              const badge = getActionBadge(log.action)
              const dateFormatted = new Date(log.created_at).toLocaleString('id-ID', {
                dateStyle: 'short',
                timeStyle: 'short',
              })

              return (
                <div key={log.id} className="p-4 space-y-3 hover:bg-surface-muted/20 transition-colors">
                  {/* Row 1: Action Badge, Number & Inspect Button */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 text-[11px] font-bold text-foreground/50 text-center shrink-0">
                        #{rowNumber}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wider font-mono truncate ${badge.style}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedLog(log)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-surface-muted border border-border-subtle text-foreground hover:text-cetiya-blue transition-colors cursor-pointer shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Detail</span>
                    </button>
                  </div>

                  {/* Row 2: Target Resource & Actor */}
                  <div className="pl-7 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-400 text-[11px]">Target:</span>
                      <span className="font-mono font-semibold text-cetiya-blue truncate">
                        {log.resource_type} {log.resource_id ? `(#${log.resource_id.substring(0, 8)})` : ''}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-400 text-[11px]">Pelaku:</span>
                      <span className="font-medium text-foreground truncate">
                        {log.actor?.full_name || (log.actor_id ? log.actor_id.substring(0, 8) : 'SISTEM')}
                        {log.actor?.role && (
                          <span className="ml-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-zinc-100 text-zinc-600 border border-zinc-200">
                            {log.actor.role}
                          </span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-zinc-500 pt-0.5">
                      <span className="text-zinc-400 text-[11px]">Waktu:</span>
                      <span className="text-[11px] font-medium">{dateFormatted} WIB</span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ============================================================================== */}
        {/* 4. Responsive Pagination Bar (Max 20 Items per Page) */}
        {/* ============================================================================== */}
        <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
          <div className="text-xs text-foreground/70 text-center sm:text-left">
            {filteredLogs.length === 0 ? (
              <span>0 entri audit log</span>
            ) : (
              <span>
                <strong className="text-foreground font-semibold">
                  {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredLogs.length)}
                </strong>{' '}
                dari{' '}
                <strong className="text-foreground font-semibold">{filteredLogs.length}</strong>{' '}
                entri audit log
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

            {/* Page indicator pills */}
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
      {/* 5. Detail Inspect Modal (Shared Modal.tsx) */}
      {/* ============================================================================== */}
      {selectedLog && (
        <Modal
          isOpen={Boolean(selectedLog)}
          onClose={() => setSelectedLog(null)}
          title="Detail Audit Log"
          description={`Rekam jejak tindakan keamanan ID #${selectedLog.id.substring(0, 8)}`}
          icon={
            <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700 border border-purple-200">
              <Shield className="w-4 h-4 text-purple-600" />
            </div>
          }
          maxWidth="lg"
        >
          <div className="space-y-4 font-sans text-xs">
            {/* Meta Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-surface-muted/40 border border-border-subtle">
              <div>
                <span className="text-[10px] text-zinc-400 block font-medium">Aksi / Tindakan:</span>
                <span className="font-mono font-bold text-foreground text-xs">
                  {selectedLog.action}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-zinc-400 block font-medium">Waktu Tercatat:</span>
                <span className="font-medium text-foreground text-xs">
                  {new Date(selectedLog.created_at).toLocaleString('id-ID', {
                    dateStyle: 'full',
                    timeStyle: 'medium',
                  })} WIB
                </span>
              </div>

              <div>
                <span className="text-[10px] text-zinc-400 block font-medium">Resource Target:</span>
                <span className="font-mono font-semibold text-cetiya-blue text-xs">
                  {selectedLog.resource_type} {selectedLog.resource_id ? `(#${selectedLog.resource_id})` : ''}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-zinc-400 block font-medium">Pelaku Tindakan:</span>
                <span className="font-medium text-foreground text-xs">
                  {selectedLog.actor?.full_name || (selectedLog.actor_id ? `ID: ${selectedLog.actor_id}` : 'SISTEM')}
                </span>
                {selectedLog.ip_address && (
                  <span className="text-[10px] text-zinc-400 block font-mono">
                    IP: {selectedLog.ip_address}
                  </span>
                )}
              </div>
            </div>

            {/* JSON Metadata Payload Viewer */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-buddha-bronze uppercase tracking-wider">
                  Metadata JSON Payload:
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyJson(selectedLog.metadata)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-border-subtle text-[11px] font-medium text-foreground/80 hover:text-cetiya-blue transition-colors cursor-pointer shadow-2xs"
                >
                  {copiedJson ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Salin Payload</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-4 rounded-2xl bg-zinc-900 text-zinc-100 font-mono text-[11px] overflow-x-auto max-h-60 leading-relaxed border border-zinc-800 shadow-inner">
                {JSON.stringify(selectedLog.metadata || {}, null, 2)}
              </pre>
            </div>

            {/* Footer Close Button */}
            <div className="pt-2 flex justify-end border-t border-border-subtle">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-surface border border-border-subtle hover:bg-surface-muted text-foreground text-xs font-semibold cursor-pointer transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
