'use client'

import { useState, useTransition, useMemo } from 'react'
import type { Database } from '@/types/database'
import {
  toggleCampaignStatusAction,
  deleteCampaignAction,
} from '@/lib/admin/actions'
import { CampaignModal } from './CampaignModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import {
  Heart,
  Plus,
  Pencil,
  Trash2,
  Check,
  AlertCircle,
  X,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Target,
  Coins,
  Calendar,
  Image as ImageIcon,
  HeartHandshake,
} from 'lucide-react'

type CampaignRow = Database['public']['Tables']['donation_campaigns']['Row']

interface CampaignsManagerProps {
  initialCampaigns: CampaignRow[]
}

const ITEMS_PER_PAGE = 20

export function CampaignsManager({ initialCampaigns }: CampaignsManagerProps) {
  const [campaigns, setCampaigns] = useState<CampaignRow[]>(initialCampaigns)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Status message
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<CampaignRow | null>(null)
  const [togglingCampaign, setTogglingCampaign] = useState<CampaignRow | null>(null)
  const [deletingCampaign, setDeletingCampaign] = useState<CampaignRow | null>(null)

  const [isPending, startTransition] = useTransition()

  // Filtered campaigns
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((camp) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        camp.title.toLowerCase().includes(q) ||
        (camp.description && camp.description.toLowerCase().includes(q))

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && camp.is_active) ||
        (statusFilter === 'INACTIVE' && !camp.is_active)

      return matchesSearch && matchesStatus
    })
  }, [campaigns, search, statusFilter])

  // Pagination (20 per page)
  const totalPages = Math.max(1, Math.ceil(filteredCampaigns.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedCampaigns = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredCampaigns.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredCampaigns, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (val: string) => {
    setStatusFilter(val)
    setCurrentPage(1)
  }

  const openCreateModal = () => {
    setEditingCampaign(null)
    setIsModalOpen(true)
  }

  const openEditModal = (camp: CampaignRow) => {
    setEditingCampaign(camp)
    setIsModalOpen(true)
  }

  // Handle Save (Create / Update) Callback
  const handleSaveSuccess = (savedCampaign: CampaignRow) => {
    setCampaigns((prev) => {
      const exists = prev.some((c) => c.id === savedCampaign.id)
      if (exists) {
        return prev.map((c) => (c.id === savedCampaign.id ? savedCampaign : c))
      }
      return [savedCampaign, ...prev]
    })
    setStatusMessage({
      type: 'success',
      text: `Program donasi "${savedCampaign.title}" berhasil disimpan.`,
    })
  }

  // Handle Toggle Status
  const handleConfirmToggleStatus = () => {
    if (!togglingCampaign) return

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await toggleCampaignStatusAction(
          togglingCampaign.id,
          togglingCampaign.is_active
        )
        if (res.success) {
          setCampaigns((prev) =>
            prev.map((c) =>
              c.id === togglingCampaign.id ? { ...c, is_active: !c.is_active } : c
            )
          )
          setStatusMessage({ type: 'success', text: res.message })
          setTogglingCampaign(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Terjadi kesalahan sistem.',
        })
      }
    })
  }

  // Handle Delete Campaign
  const handleConfirmDelete = () => {
    if (!deletingCampaign) return

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await deleteCampaignAction(deletingCampaign.id)
        if (res.success) {
          setCampaigns((prev) => prev.filter((c) => c.id !== deletingCampaign.id))
          setStatusMessage({ type: 'success', text: res.message })
          setDeletingCampaign(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Terjadi kesalahan sistem.',
        })
      }
    })
  }

  const formatCurrency = (val: number | null | undefined) => {
    if (!val || val === 0) return 'Rp 0'
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  return (
    <div className="space-y-6 font-sans">
      {/* ============================================================================== */}
      {/* Page Header with Top-Right Action Button */}
      {/* ============================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold tracking-wide uppercase border border-amber-200">
            <HeartHandshake className="w-3.5 h-3.5" />
            Dana Paramita Cetiya
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Program Donasi Cetiya
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola tujuan penyaluran dana umat, tetapkan target nominal sukarela, dan atur visibilitas program.
          </p>
        </div>

        {/* Top-Right "Tambah Program" Action Button */}
        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md border border-cetiya-blue-light/30 transition-all cursor-pointer group"
          >
            <Plus className="w-4 h-4 text-aryavamsa-gold-light group-hover:scale-110 transition-transform" />
            <span>Tambah Program Baru</span>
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

      {/* Controls Bar: Responsive Search & Filtering */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-2xl border border-border-subtle shadow-xs">
        {/* Search Bar with Icon */}
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 text-aryavamsa-gold-dark absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari judul program atau deskripsi..."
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
          {/* Status Filter */}
          <div className="flex-1 sm:flex-initial flex items-center gap-1.5 bg-surface-muted/40 border border-border-subtle rounded-xl px-2.5 py-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-aryavamsa-gold-dark shrink-0" />
            <span className="text-[11px] font-semibold text-buddha-bronze/70 whitespace-nowrap">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="w-full sm:w-auto bg-transparent text-xs text-foreground font-semibold focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL">Semua Program</option>
              <option value="ACTIVE">Aktif (Publik)</option>
              <option value="INACTIVE">Nonaktif</option>
            </select>
          </div>

          {/* Reset Filters button */}
          {(search || statusFilter !== 'ALL') && (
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
                <th className="py-3.5 px-5">Program Donasi</th>
                <th className="py-3.5 px-4">Terkumpul</th>
                <th className="py-3.5 px-4">Target Dana</th>
                <th className="py-3.5 px-4">Progress</th>
                <th className="py-3.5 px-4">Status Visibilitas</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-sans">
              {paginatedCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-zinc-400">
                    <Heart className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground/70">
                      Tidak ditemukan program donasi yang sesuai.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Coba sesuaikan kata kunci pencarian atau klik &quot;Tambah Program Baru&quot;.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedCampaigns.map((camp, index) => {
                  const target = camp.target_amount || 0
                  const current = camp.current_amount || 0
                  const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0
                  const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1

                  return (
                    <tr
                      key={camp.id}
                      className="hover:bg-surface-muted/30 transition-colors"
                    >
                      {/* Row Number */}
                      <td className="py-3.5 px-4 text-center text-foreground/60 font-medium text-xs">
                        {rowNumber}
                      </td>

                      {/* Cover Thumbnail & Title */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3 max-w-md">
                          <div className="w-12 h-12 rounded-xl bg-aryavamsa-gold-pale border border-border-subtle overflow-hidden shrink-0 flex items-center justify-center shadow-2xs">
                            {camp.image_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={camp.image_url}
                                alt={camp.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="w-5 h-5 text-aryavamsa-gold" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="font-semibold text-foreground text-sm block truncate">
                              {camp.title}
                            </span>
                            <span className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
                              {camp.description || 'Tidak ada deskripsi.'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Terkumpul */}
                      <td className="py-3.5 px-4 font-semibold text-emerald-700 font-mono text-xs">
                        {formatCurrency(current)}
                      </td>

                      {/* Target */}
                      <td className="py-3.5 px-4 text-foreground/80 font-mono text-xs">
                        {target > 0 ? (
                          formatCurrency(target)
                        ) : (
                          <span className="text-zinc-400 italic font-sans text-[11px]">
                            Tanpa Target
                          </span>
                        )}
                      </td>

                      {/* Progress Bar */}
                      <td className="py-3.5 px-4 w-36">
                        {target > 0 ? (
                          <div className="space-y-1">
                            <div className="w-full bg-surface-muted h-2 rounded-full overflow-hidden border border-border-subtle/60">
                              <div
                                className="bg-aryavamsa-gold h-full rounded-full transition-all"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-zinc-500 font-medium block">
                              {percent}% tercapai
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-zinc-400 font-sans">
                            Dana Rutin
                          </span>
                        )}
                      </td>

                      {/* Status Visibilitas Badge */}
                      <td className="py-3.5 px-4">
                        {camp.is_active ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Aktif (Publik)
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
                          {/* 1. Edit Action Icon (Pencil) */}
                          <button
                            type="button"
                            onClick={() => openEditModal(camp)}
                            className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                            title="Edit Data & Target Program"
                            aria-label={`Edit ${camp.title}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* 2. Toggle Status Action Icon (Eye / EyeOff) */}
                          <button
                            type="button"
                            onClick={() => setTogglingCampaign(camp)}
                            className={`p-1.5 rounded-lg border border-transparent transition-all cursor-pointer shadow-2xs ${
                              camp.is_active
                                ? 'text-amber-700 hover:text-amber-800 hover:bg-amber-50 hover:border-amber-200'
                                : 'text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 hover:border-emerald-200'
                            }`}
                            title={
                              camp.is_active
                                ? 'Sembunyikan dari Halaman Publik'
                                : 'Tampilkan di Halaman Publik'
                            }
                            aria-label={
                              camp.is_active
                                ? `Nonaktifkan visibilitas ${camp.title}`
                                : `Aktifkan visibilitas ${camp.title}`
                            }
                          >
                            {camp.is_active ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>

                          {/* 3. Delete Action Icon (Trash2) */}
                          <button
                            type="button"
                            onClick={() => setDeletingCampaign(camp)}
                            className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer shadow-2xs"
                            title="Hapus Program Donasi"
                            aria-label={`Hapus ${camp.title}`}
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
          {paginatedCampaigns.length === 0 ? (
            <div className="py-12 px-4 text-center text-zinc-400">
              <Heart className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/70">
                Tidak ditemukan program donasi yang sesuai.
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Coba sesuaikan kata kunci pencarian atau klik tombol Tambah Program.
              </p>
            </div>
          ) : (
            paginatedCampaigns.map((camp, index) => {
              const target = camp.target_amount || 0
              const current = camp.current_amount || 0
              const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0
              const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1

              return (
                <div key={camp.id} className="p-4 space-y-3 hover:bg-surface-muted/20 transition-colors">
                  {/* Row 1: Number, Thumbnail, Title & Action Icons */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-[11px] font-bold text-foreground/50 text-center shrink-0">
                        #{rowNumber}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-aryavamsa-gold-pale border border-border-subtle overflow-hidden shrink-0 flex items-center justify-center shadow-2xs">
                        {camp.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={camp.image_url}
                            alt={camp.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-aryavamsa-gold" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-foreground text-sm block truncate">
                          {camp.title}
                        </span>
                        <span className="text-[11px] text-zinc-400 block truncate">
                          {camp.description || 'Tidak ada deskripsi.'}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons for Mobile */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(camp)}
                        className="p-2 rounded-lg text-foreground/70 hover:text-cetiya-blue bg-surface-muted/50 border border-border-subtle transition-all cursor-pointer"
                        title="Edit Data Program"
                        aria-label={`Edit ${camp.title}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setTogglingCampaign(camp)}
                        className={`p-2 rounded-lg border transition-all cursor-pointer ${
                          camp.is_active
                            ? 'text-amber-700 bg-amber-50/80 border-amber-200'
                            : 'text-emerald-700 bg-emerald-50/80 border-emerald-200'
                        }`}
                        title={
                          camp.is_active
                            ? 'Sembunyikan dari Halaman Publik'
                            : 'Tampilkan di Halaman Publik'
                        }
                        aria-label={
                          camp.is_active
                            ? `Nonaktifkan visibilitas ${camp.title}`
                            : `Aktifkan visibilitas ${camp.title}`
                        }
                      >
                        {camp.is_active ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingCampaign(camp)}
                        className="p-2 rounded-lg text-rose-600 bg-rose-50/80 border border-rose-200 transition-all cursor-pointer"
                        title="Hapus Program Donasi"
                        aria-label={`Hapus ${camp.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Status Badge */}
                  <div className="flex items-center gap-2 pl-7">
                    {camp.is_active ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Aktif (Publik)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-600 border border-zinc-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                        Nonaktif
                      </span>
                    )}
                  </div>

                  {/* Row 3: Financial Progress */}
                  <div className="pl-7 space-y-1.5 pt-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500">Terkumpul:</span>
                      <span className="font-semibold text-emerald-700 font-mono">
                        {formatCurrency(current)}
                      </span>
                    </div>

                    {target > 0 && (
                      <>
                        <div className="w-full bg-surface-muted h-2 rounded-full overflow-hidden border border-border-subtle/50">
                          <div
                            className="bg-aryavamsa-gold h-full rounded-full"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center text-[11px] text-zinc-400">
                          <span>{percent}% tercapai</span>
                          <span>Target: {formatCurrency(target)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ============================================================================== */}
        {/* Responsive Pagination Bar (Max 20 Items per Page) */}
        {/* ============================================================================== */}
        <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
          <div className="text-xs text-foreground/70 text-center sm:text-left">
            {filteredCampaigns.length === 0 ? (
              <span>0 program</span>
            ) : (
              <span>
                <strong className="text-foreground font-semibold">
                  {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredCampaigns.length)}
                </strong>{' '}
                dari{' '}
                <strong className="text-foreground font-semibold">{filteredCampaigns.length}</strong>{' '}
                program donasi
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
      {/* REUSABLE MODAL 1: FORM TAMBAH / EDIT PROGRAM DONASI (DENGAN FILE UPLOAD) */}
      {/* ============================================================================== */}
      <CampaignModal
        isOpen={isModalOpen}
        campaign={editingCampaign}
        onClose={() => {
          setIsModalOpen(false)
          setEditingCampaign(null)
        }}
        onSuccess={handleSaveSuccess}
        onError={(errMsg) => setStatusMessage({ type: 'error', text: errMsg })}
      />

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 2: KONFIRMASI VISIBILITAS PUBLIK */}
      {/* ============================================================================== */}
      {togglingCampaign && (
        <ConfirmModal
          isOpen={!!togglingCampaign}
          onClose={() => setTogglingCampaign(null)}
          onConfirm={handleConfirmToggleStatus}
          isLoading={isPending}
          variant={togglingCampaign.is_active ? 'warning' : 'success'}
          title={
            togglingCampaign.is_active
              ? 'Nonaktifkan Program Donasi?'
              : 'Aktifkan Program Donasi?'
          }
          icon={
            togglingCampaign.is_active ? (
              <EyeOff className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
            )
          }
          message={
            <span>
              Apakah Anda yakin ingin{' '}
              <strong>
                {togglingCampaign.is_active ? 'menyembunyikan' : 'menampilkan'}
              </strong>{' '}
              program <strong>&quot;{togglingCampaign.title}&quot;</strong> pada daftar donasi publik?
            </span>
          }
          confirmText={
            togglingCampaign.is_active ? 'Ya, Sembunyikan' : 'Ya, Tampilkan'
          }
        />
      )}

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 3: KONFIRMASI HAPUS PROGRAM */}
      {/* ============================================================================== */}
      {deletingCampaign && (
        <ConfirmModal
          isOpen={!!deletingCampaign}
          onClose={() => setDeletingCampaign(null)}
          onConfirm={handleConfirmDelete}
          isLoading={isPending}
          variant="danger"
          title="Hapus Program Donasi?"
          message={
            <span>
              Tindakan ini akan menghapus program donasi{' '}
              <strong>&quot;{deletingCampaign.title}&quot;</strong>. Jika sudah ada data donasi umat yang terkait dengan program ini, penghapusan akan dibatalkan demi integritas pelaporan keuangan.
            </span>
          }
          confirmText="Ya, Hapus"
        />
      )}
    </div>
  )
}
