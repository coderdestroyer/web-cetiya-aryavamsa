'use client'

import { useState, useTransition, useMemo } from 'react'
import type { Database, ContentStatus } from '@/types/database'
import {
  toggleEventStatusAction,
  deleteEventAction,
} from '@/lib/content/actions'
import { EventModal } from './EventModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import Image from 'next/image'
import {
  CalendarDays,
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  AlertCircle,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react'

type EventRow = Database['public']['Tables']['events']['Row']

interface EventsManagerProps {
  initialEvents: EventRow[]
}

const ITEMS_PER_PAGE = 20

export function EventsManager({ initialEvents }: EventsManagerProps) {
  const [events, setEvents] = useState<EventRow[]>(initialEvents)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | ContentStatus>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Status alerts
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventRow | null>(null)
  const [statusTogglingEvent, setStatusTogglingEvent] = useState<EventRow | null>(null)
  const [deletingEvent, setDeletingEvent] = useState<EventRow | null>(null)

  const [isPending, startTransition] = useTransition()

  // Summary statistics
  const stats = useMemo(() => {
    return {
      total: events.length,
      published: events.filter((e) => e.status === 'PUBLISHED').length,
      draft: events.filter((e) => e.status === 'DRAFT').length,
      archived: events.filter((e) => e.status === 'ARCHIVED').length,
    }
  }, [events])

  // Filtered events
  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        (e.short_description && e.short_description.toLowerCase().includes(q))

      const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [events, search, statusFilter])

  // Pagination (20 per page)
  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedEvents = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredEvents.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredEvents, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (val: 'ALL' | ContentStatus) => {
    setStatusFilter(val)
    setCurrentPage(1)
  }

  // Handle Event Saved (Create / Edit)
  const handleEventSaved = (saved: EventRow) => {
    setEvents((prev) => {
      const idx = prev.findIndex((e) => e.id === saved.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = saved
        return next
      }
      return [saved, ...prev]
    })
    setStatusMessage({
      type: 'success',
      text: `Kegiatan "${saved.title}" berhasil disimpan.`,
    })
  }

  // Handle Status Toggle (e.g. DRAFT <-> PUBLISHED)
  const handleConfirmToggleStatus = () => {
    if (!statusTogglingEvent) return

    const nextStatus: ContentStatus =
      statusTogglingEvent.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await toggleEventStatusAction(statusTogglingEvent.id, nextStatus)
        if (res.success) {
          setEvents((prev) =>
            prev.map((e) =>
              e.id === statusTogglingEvent.id ? { ...e, status: nextStatus } : e
            )
          )
          setStatusMessage({ type: 'success', text: res.message })
          setStatusTogglingEvent(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal memperbarui status.',
        })
      }
    })
  }

  // Handle Delete Event
  const handleConfirmDelete = () => {
    if (!deletingEvent) return

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await deleteEventAction(deletingEvent.id)
        if (res.success) {
          setEvents((prev) => prev.filter((e) => e.id !== deletingEvent.id))
          setStatusMessage({ type: 'success', text: res.message })
          setDeletingEvent(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal menghapus kegiatan.',
        })
      }
    })
  }

  const getStatusBadge = (status: ContentStatus) => {
    switch (status) {
      case 'PUBLISHED':
        return {
          label: 'PUBLISHED',
          style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        }
      case 'DRAFT':
        return {
          label: 'DRAFT',
          style: 'bg-amber-50 text-amber-800 border-amber-200',
        }
      case 'ARCHIVED':
        return {
          label: 'ARCHIVED',
          style: 'bg-zinc-100 text-zinc-600 border-zinc-200',
        }
    }
  }

  return (
    <div className="space-y-6 font-sans">
      {/* ============================================================================== */}
      {/* Page Header with Top-Right Action Button */}
      {/* ============================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold tracking-wide uppercase border border-border-subtle">
            <CalendarDays className="w-3.5 h-3.5 text-zinc-500" />
            Manajemen Konten
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Kelola Jadwal Kegiatan & Puja Bakti
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola jadwal kebaktian rutin, perayaan hari suci (Waisak, Asadha, Kathina), dan kegiatan komunitas Dhamma Cetiya.
          </p>
        </div>

        {/* Top-Right "Tambah Kegiatan" Button */}
        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setEditingEvent(null)
              setIsModalOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md border border-cetiya-blue-light/30 transition-all cursor-pointer group"
          >
            <Plus className="w-4 h-4 text-aryavamsa-gold-light group-hover:scale-110 transition-transform" />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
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

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-zinc-400 font-medium block">Total Kegiatan</span>
          <span className="font-serif text-2xl font-bold text-cetiya-blue-dark block">
            {stats.total}
          </span>
          <span className="text-[11px] text-zinc-500">Tercatat dalam sistem</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-emerald-600 font-medium block">Diterbitkan</span>
          <span className="font-serif text-2xl font-bold text-emerald-700 block">
            {stats.published}
          </span>
          <span className="text-[11px] text-zinc-500">Tampil di beranda publik</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-amber-600 font-medium block">Draft Internal</span>
          <span className="font-serif text-2xl font-bold text-amber-700 block">
            {stats.draft}
          </span>
          <span className="text-[11px] text-zinc-500">Belum dipublikasikan</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-zinc-500 font-medium block">Diarsipkan</span>
          <span className="font-serif text-2xl font-bold text-zinc-700 block">
            {stats.archived}
          </span>
          <span className="text-[11px] text-zinc-500">Kegiatan lampau</span>
        </div>
      </div>

      {/* Controls Bar: Search & Status Filter */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-2xl border border-border-subtle shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 text-aryavamsa-gold-dark absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari judul kegiatan, lokasi, atau deskripsi..."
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

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {[
            { id: 'ALL', label: 'Semua' },
            { id: 'PUBLISHED', label: 'Published' },
            { id: 'DRAFT', label: 'Draft' },
            { id: 'ARCHIVED', label: 'Archived' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleStatusFilterChange(tab.id as 'ALL' | ContentStatus)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === tab.id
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

      {/* Main Table Container */}
      <div className="rounded-2xl border border-border-subtle bg-surface shadow-xs overflow-hidden">
        {/* ============================================================================== */}
        {/* DESKTOP & TABLET VIEW (md and up): Tabular Display */}
        {/* ============================================================================== */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-muted/70 border-b border-border-subtle text-foreground/75 uppercase tracking-wider text-[10px] font-semibold">
              <tr>
                <th className="py-3.5 px-4 text-center w-12">No.</th>
                <th className="py-3.5 px-4 w-16">Cover</th>
                <th className="py-3.5 px-5">Nama Kegiatan</th>
                <th className="py-3.5 px-4">Jadwal & Waktu</th>
                <th className="py-3.5 px-4">Lokasi</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-sans">
              {paginatedEvents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-zinc-400">
                    <CalendarDays className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground/70">
                      Tidak ditemukan data kegiatan yang sesuai.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Klik tombol &quot;Tambah Kegiatan&quot; untuk mempublikasikan jadwal baru.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedEvents.map((evt, index) => {
                  const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
                  const badge = getStatusBadge(evt.status)
                  const startDateFormatted = new Date(evt.start_date).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })

                  return (
                    <tr
                      key={evt.id}
                      className="hover:bg-surface-muted/30 transition-colors"
                    >
                      {/* Row Number */}
                      <td className="py-3.5 px-4 text-center text-foreground/60 font-medium text-xs">
                        {rowNumber}
                      </td>

                      {/* Cover Thumbnail */}
                      <td className="py-3.5 px-4">
                        <div className="relative w-12 h-10 rounded-lg overflow-hidden border border-border-subtle bg-surface-muted shrink-0">
                          {evt.cover_image_url ? (
                            <Image
                              src={evt.cover_image_url}
                              alt={evt.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-400">
                              <CalendarDays className="w-4 h-4 opacity-40" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Judul & Short Description */}
                      <td className="py-3.5 px-5">
                        <div className="space-y-0.5 max-w-sm">
                          <span className="font-semibold text-foreground text-xs block truncate">
                            {evt.title}
                          </span>
                          <span className="text-[11px] text-zinc-500 block line-clamp-1">
                            {evt.short_description || evt.location}
                          </span>
                        </div>
                      </td>

                      {/* Jadwal & Waktu */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="space-y-0.5">
                          <span className="font-medium text-foreground text-xs block">
                            {startDateFormatted}
                          </span>
                          <span className="text-[11px] text-zinc-400 block">
                            {evt.time_text || '19:00 WIB'}
                          </span>
                        </div>
                      </td>

                      {/* Lokasi */}
                      <td className="py-3.5 px-4">
                        <span className="text-foreground/80 text-xs block truncate max-w-[150px]" title={evt.location}>
                          {evt.location}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider font-mono ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {/* Toggle Status */}
                          <button
                            type="button"
                            onClick={() => setStatusTogglingEvent(evt)}
                            className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                            title={
                              evt.status === 'PUBLISHED'
                                ? 'Tarik kembali ke Draft'
                                : 'Publikasikan ke Website'
                            }
                            aria-label="Toggle status kegiatan"
                          >
                            {evt.status === 'PUBLISHED' ? (
                              <EyeOff className="w-4 h-4 text-amber-600" />
                            ) : (
                              <Eye className="w-4 h-4 text-emerald-600" />
                            )}
                          </button>

                          {/* Edit Action */}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(evt)
                              setIsModalOpen(true)
                            }}
                            className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                            title="Edit Kegiatan"
                            aria-label={`Edit ${evt.title}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* Delete Action */}
                          <button
                            type="button"
                            onClick={() => setDeletingEvent(evt)}
                            className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer shadow-2xs"
                            title="Hapus Kegiatan"
                            aria-label={`Hapus ${evt.title}`}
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
          {paginatedEvents.length === 0 ? (
            <div className="py-12 px-4 text-center text-zinc-400">
              <CalendarDays className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/70">
                Tidak ditemukan data kegiatan yang sesuai.
              </p>
            </div>
          ) : (
            paginatedEvents.map((evt, index) => {
              const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
              const badge = getStatusBadge(evt.status)
              const startDateFormatted = new Date(evt.start_date).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })

              return (
                <div key={evt.id} className="p-4 space-y-3 hover:bg-surface-muted/20 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-5 text-[11px] font-bold text-foreground/50 text-center shrink-0 mt-1">
                        #{rowNumber}
                      </span>
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-border-subtle bg-surface-muted shrink-0">
                        {evt.cover_image_url ? (
                          <Image
                            src={evt.cover_image_url}
                            alt={evt.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-400">
                            <CalendarDays className="w-4 h-4 opacity-40" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-xs text-foreground block truncate">
                          {evt.title}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.2 rounded-full text-[9px] font-bold border tracking-wider font-mono ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setStatusTogglingEvent(evt)}
                        className="p-2 rounded-lg bg-surface-muted/60 border border-border-subtle text-foreground hover:text-cetiya-blue transition-colors cursor-pointer"
                        title="Toggle Status"
                      >
                        {evt.status === 'PUBLISHED' ? (
                          <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingEvent(evt)
                          setIsModalOpen(true)
                        }}
                        className="p-2 rounded-lg bg-surface-muted/60 border border-border-subtle text-foreground hover:text-cetiya-blue transition-colors cursor-pointer"
                        title="Edit Kegiatan"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingEvent(evt)}
                        className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 transition-colors cursor-pointer"
                        title="Hapus Kegiatan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Meta: Schedule & Location */}
                  <div className="pl-7 space-y-1 text-xs text-foreground/80">
                    <div className="flex items-center gap-1.5 text-zinc-500">
                      <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span>{startDateFormatted} • {evt.time_text || '19:00 WIB'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-zinc-500">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ============================================================================== */}
        {/* Pagination Bar */}
        {/* ============================================================================== */}
        <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
          <div className="text-xs text-foreground/70 text-center sm:text-left">
            {filteredEvents.length === 0 ? (
              <span>0 kegiatan</span>
            ) : (
              <span>
                <strong className="text-foreground font-semibold">
                  {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredEvents.length)}
                </strong>{' '}
                dari{' '}
                <strong className="text-foreground font-semibold">{filteredEvents.length}</strong>{' '}
                kegiatan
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

      {/* Reusable Form Modal */}
      <EventModal
        isOpen={isModalOpen}
        event={editingEvent}
        onClose={() => {
          setIsModalOpen(false)
          setEditingEvent(null)
        }}
        onSuccess={handleEventSaved}
        onError={(errMsg) => setStatusMessage({ type: 'error', text: errMsg })}
      />

      {/* Status Toggle Modal */}
      {statusTogglingEvent && (
        <ConfirmModal
          isOpen={Boolean(statusTogglingEvent)}
          onClose={() => setStatusTogglingEvent(null)}
          onConfirm={handleConfirmToggleStatus}
          isLoading={isPending}
          variant={statusTogglingEvent.status === 'PUBLISHED' ? 'danger' : 'info'}
          title={
            statusTogglingEvent.status === 'PUBLISHED'
              ? 'Tarik Publikasi Kegiatan?'
              : 'Publikasikan Kegiatan?'
          }
          message={
            <span>
              {statusTogglingEvent.status === 'PUBLISHED' ? (
                <>
                  Kegiatan <strong>&quot;{statusTogglingEvent.title}&quot;</strong> akan diubah statusnya menjadi <strong>DRAFT</strong> dan tidak lagi terlihat oleh umat di halaman beranda.
                </>
              ) : (
                <>
                  Kegiatan <strong>&quot;{statusTogglingEvent.title}&quot;</strong> akan dipublikasikan ke publik di halaman beranda Cetiya.
                </>
              )}
            </span>
          }
          confirmText={
            statusTogglingEvent.status === 'PUBLISHED'
              ? 'Ya, Ubah ke Draft'
              : 'Ya, Publikasikan'
          }
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingEvent && (
        <ConfirmModal
          isOpen={Boolean(deletingEvent)}
          onClose={() => setDeletingEvent(null)}
          onConfirm={handleConfirmDelete}
          isLoading={isPending}
          variant="danger"
          title="Hapus Kegiatan?"
          message={
            <span>
              Apakah Anda yakin ingin menghapus kegiatan{' '}
              <strong>&quot;{deletingEvent.title}&quot;</strong> secara permanen?
            </span>
          }
          confirmText="Ya, Hapus"
        />
      )}
    </div>
  )
}
