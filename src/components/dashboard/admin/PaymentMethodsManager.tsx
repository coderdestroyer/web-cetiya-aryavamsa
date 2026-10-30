'use client'

import { useState, useTransition, useMemo } from 'react'
import type { Database } from '@/types/database'
import {
  togglePaymentMethodStatusAction,
  deletePaymentMethodAction,
} from '@/lib/admin/actions'
import { PaymentMethodModal } from './PaymentMethodModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import {
  CreditCard,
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
  QrCode,
  Building2,
  Copy,
  ExternalLink,
} from 'lucide-react'

type PaymentMethodRow = Database['public']['Tables']['payment_methods']['Row']

interface PaymentMethodsManagerProps {
  initialMethods: PaymentMethodRow[]
}

const ITEMS_PER_PAGE = 20

export function PaymentMethodsManager({ initialMethods }: PaymentMethodsManagerProps) {
  const [methods, setMethods] = useState<PaymentMethodRow[]>(initialMethods)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Status message
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMethod, setEditingMethod] = useState<PaymentMethodRow | null>(null)
  const [togglingMethod, setTogglingMethod] = useState<PaymentMethodRow | null>(null)
  const [deletingMethod, setDeletingMethod] = useState<PaymentMethodRow | null>(null)
  const [viewingQrMethod, setViewingQrMethod] = useState<PaymentMethodRow | null>(null)

  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Filtered methods
  const filteredMethods = useMemo(() => {
    return methods.filter((item) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.bank_name.toLowerCase().includes(q) ||
        item.account_holder.toLowerCase().includes(q) ||
        item.account_number.toLowerCase().includes(q)

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && item.is_active) ||
        (statusFilter === 'INACTIVE' && !item.is_active)

      return matchesSearch && matchesStatus
    })
  }, [methods, search, statusFilter])

  // Pagination (20 per page)
  const totalPages = Math.max(1, Math.ceil(filteredMethods.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedMethods = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredMethods.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredMethods, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (val: string) => {
    setStatusFilter(val)
    setCurrentPage(1)
  }

  const openCreateModal = () => {
    setEditingMethod(null)
    setIsModalOpen(true)
  }

  const openEditModal = (item: PaymentMethodRow) => {
    setEditingMethod(item)
    setIsModalOpen(true)
  }

  const handleCopyAccount = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  // Handle Save (Create / Update) Callback
  const handleSaveSuccess = (savedMethod: PaymentMethodRow) => {
    setMethods((prev) => {
      const exists = prev.some((m) => m.id === savedMethod.id)
      if (exists) {
        return prev.map((m) => (m.id === savedMethod.id ? savedMethod : m))
      }
      return [savedMethod, ...prev]
    })
    setStatusMessage({
      type: 'success',
      text: `Metode pembayaran ${savedMethod.bank_name} berhasil disimpan.`,
    })
  }

  // Handle Toggle Status
  const handleConfirmToggleStatus = () => {
    if (!togglingMethod) return

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await togglePaymentMethodStatusAction(
          togglingMethod.id,
          togglingMethod.is_active
        )
        if (res.success) {
          setMethods((prev) =>
            prev.map((m) =>
              m.id === togglingMethod.id ? { ...m, is_active: !m.is_active } : m
            )
          )
          setStatusMessage({ type: 'success', text: res.message })
          setTogglingMethod(null)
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

  // Handle Delete Method
  const handleConfirmDelete = () => {
    if (!deletingMethod) return

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await deletePaymentMethodAction(deletingMethod.id)
        if (res.success) {
          setMethods((prev) => prev.filter((m) => m.id !== deletingMethod.id))
          setStatusMessage({ type: 'success', text: res.message })
          setDeletingMethod(null)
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

  return (
    <div className="space-y-6 font-sans">
      {/* ============================================================================== */}
      {/* Page Header with Top-Right Action Button */}
      {/* ============================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold tracking-wide uppercase border border-blue-200">
            <CreditCard className="w-3.5 h-3.5" />
            Rekening Resmi Cetiya
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Metode Pembayaran & Rekening
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola nomor rekening bank resmi dan kode QRIS Cetiya untuk penerimaan dana kebajikan umat.
          </p>
        </div>

        {/* Top-Right "Tambah Rekening / QRIS" Action Button */}
        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md border border-cetiya-blue-light/30 transition-all cursor-pointer group"
          >
            <Plus className="w-4 h-4 text-aryavamsa-gold-light group-hover:scale-110 transition-transform" />
            <span>Tambah Rekening / QRIS</span>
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
            placeholder="Cari nama bank, nomor rekening, pemilik..."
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
              <option value="ALL">Semua Rekening</option>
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
                <th className="py-3.5 px-5">Metode / Bank</th>
                <th className="py-3.5 px-4">Nomor Rekening</th>
                <th className="py-3.5 px-4">Atas Nama</th>
                <th className="py-3.5 px-4 text-center">QRIS</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-sans">
              {paginatedMethods.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-zinc-400">
                    <CreditCard className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground/70">
                      Tidak ditemukan metode pembayaran yang sesuai.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Coba sesuaikan kata kunci pencarian atau klik &quot;Tambah Rekening / QRIS&quot;.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedMethods.map((item, index) => {
                  const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
                  const isCopied = copiedId === item.id

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-surface-muted/30 transition-colors"
                    >
                      {/* Row Number */}
                      <td className="py-3.5 px-4 text-center text-foreground/60 font-medium text-xs">
                        {rowNumber}
                      </td>

                      {/* Bank / Provider Name */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-cetiya-blue font-bold text-xs shrink-0 shadow-2xs">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-semibold text-foreground text-sm block">
                              {item.bank_name}
                            </span>
                            {item.instructions && (
                              <span className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                                {item.instructions}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Account Number with Copy Button */}
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1.5 bg-surface-muted/50 px-2.5 py-1 rounded-lg border border-border-subtle">
                          <span className="font-mono text-xs font-bold text-foreground">
                            {item.account_number}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyAccount(item.id, item.account_number)}
                            className="text-zinc-400 hover:text-cetiya-blue transition-colors cursor-pointer p-0.5"
                            title="Salin nomor rekening"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Account Holder */}
                      <td className="py-3.5 px-4 text-foreground/80 font-medium text-xs">
                        {item.account_holder}
                      </td>

                      {/* QRIS Status Thumbnail */}
                      <td className="py-3.5 px-4 text-center">
                        {item.qr_image_url ? (
                          <button
                            type="button"
                            onClick={() => setViewingQrMethod(item)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-aryavamsa-gold-pale/60 hover:bg-aryavamsa-gold-pale text-buddha-bronze border border-aryavamsa-gold/30 text-[11px] font-semibold transition-colors cursor-pointer"
                            title="Lihat Barcode QRIS"
                          >
                            <QrCode className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                            <span>Lihat QR</span>
                          </button>
                        ) : (
                          <span className="text-zinc-400 text-[11px] italic">Tidak ada</span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4">
                        {item.is_active ? (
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
                          {/* 1. Edit Action (Pencil) */}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                            title="Edit Data Rekening & QRIS"
                            aria-label={`Edit ${item.bank_name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* 2. Toggle Status Action (Eye / EyeOff) */}
                          <button
                            type="button"
                            onClick={() => setTogglingMethod(item)}
                            className={`p-1.5 rounded-lg border border-transparent transition-all cursor-pointer shadow-2xs ${
                              item.is_active
                                ? 'text-amber-700 hover:text-amber-800 hover:bg-amber-50 hover:border-amber-200'
                                : 'text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 hover:border-emerald-200'
                            }`}
                            title={
                              item.is_active
                                ? 'Sembunyikan dari Opsi Donasi'
                                : 'Aktifkan untuk Donasi Umat'
                            }
                            aria-label={
                              item.is_active
                                ? `Nonaktifkan ${item.bank_name}`
                                : `Aktifkan ${item.bank_name}`
                            }
                          >
                            {item.is_active ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>

                          {/* 3. Delete Action (Trash2) */}
                          <button
                            type="button"
                            onClick={() => setDeletingMethod(item)}
                            className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer shadow-2xs"
                            title="Hapus Metode Pembayaran"
                            aria-label={`Hapus ${item.bank_name}`}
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
          {paginatedMethods.length === 0 ? (
            <div className="py-12 px-4 text-center text-zinc-400">
              <CreditCard className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/70">
                Tidak ditemukan metode pembayaran yang sesuai.
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Coba sesuaikan kata kunci pencarian atau klik tombol Tambah Rekening.
              </p>
            </div>
          ) : (
            paginatedMethods.map((item, index) => {
              const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
              const isCopied = copiedId === item.id

              return (
                <div key={item.id} className="p-4 space-y-3 hover:bg-surface-muted/20 transition-colors">
                  {/* Row 1: Number, Bank Name & Action Icons */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-[11px] font-bold text-foreground/50 text-center shrink-0">
                        #{rowNumber}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-cetiya-blue font-bold text-xs shrink-0 shadow-2xs">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-foreground text-sm block truncate">
                          {item.bank_name}
                        </span>
                        <span className="text-[11px] text-zinc-500 block truncate">
                          A/N: <strong>{item.account_holder}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons for Mobile */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-2 rounded-lg text-foreground/70 hover:text-cetiya-blue bg-surface-muted/50 border border-border-subtle transition-all cursor-pointer"
                        title="Edit Data Rekening"
                        aria-label={`Edit ${item.bank_name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setTogglingMethod(item)}
                        className={`p-2 rounded-lg border transition-all cursor-pointer ${
                          item.is_active
                            ? 'text-amber-700 bg-amber-50/80 border-amber-200'
                            : 'text-emerald-700 bg-emerald-50/80 border-emerald-200'
                        }`}
                        title={
                          item.is_active
                            ? 'Sembunyikan dari Halaman Publik'
                            : 'Tampilkan di Halaman Publik'
                        }
                        aria-label={
                          item.is_active
                            ? `Nonaktifkan ${item.bank_name}`
                            : `Aktifkan ${item.bank_name}`
                        }
                      >
                        {item.is_active ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingMethod(item)}
                        className="p-2 rounded-lg text-rose-600 bg-rose-50/80 border border-rose-200 transition-all cursor-pointer"
                        title="Hapus Metode Pembayaran"
                        aria-label={`Hapus ${item.bank_name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Account Number & Copy */}
                  <div className="pl-7 flex items-center justify-between gap-2 bg-surface-muted/40 p-2.5 rounded-xl border border-border-subtle/60">
                    <div className="min-w-0">
                      <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
                        Nomor Rekening
                      </span>
                      <span className="font-mono text-xs font-bold text-foreground truncate block">
                        {item.account_number}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyAccount(item.id, item.account_number)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-border-subtle text-[11px] font-medium text-foreground hover:bg-surface-muted transition-colors cursor-pointer shrink-0 shadow-2xs"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-zinc-400" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Row 3: Status Badge & QRIS Trigger */}
                  <div className="flex items-center justify-between pl-7 pt-1">
                    <div>
                      {item.is_active ? (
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

                    {item.qr_image_url && (
                      <button
                        type="button"
                        onClick={() => setViewingQrMethod(item)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-cetiya-blue hover:underline cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Lihat QRIS</span>
                      </button>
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
            {filteredMethods.length === 0 ? (
              <span>0 rekening</span>
            ) : (
              <span>
                <strong className="text-foreground font-semibold">
                  {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredMethods.length)}
                </strong>{' '}
                dari{' '}
                <strong className="text-foreground font-semibold">{filteredMethods.length}</strong>{' '}
                rekening pembayaran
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
      {/* REUSABLE MODAL 1: FORM TAMBAH / EDIT METODE (DENGAN FILE UPLOAD QRIS) */}
      {/* ============================================================================== */}
      <PaymentMethodModal
        isOpen={isModalOpen}
        method={editingMethod}
        onClose={() => {
          setIsModalOpen(false)
          setEditingMethod(null)
        }}
        onSuccess={handleSaveSuccess}
        onError={(errMsg) => setStatusMessage({ type: 'error', text: errMsg })}
      />

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 2: KONFIRMASI STATUS VISIBILITAS */}
      {/* ============================================================================== */}
      {togglingMethod && (
        <ConfirmModal
          isOpen={!!togglingMethod}
          onClose={() => setTogglingMethod(null)}
          onConfirm={handleConfirmToggleStatus}
          isLoading={isPending}
          variant={togglingMethod.is_active ? 'warning' : 'success'}
          title={
            togglingMethod.is_active
              ? 'Nonaktifkan Metode Pembayaran?'
              : 'Aktifkan Metode Pembayaran?'
          }
          icon={
            togglingMethod.is_active ? (
              <EyeOff className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
            )
          }
          message={
            <span>
              Apakah Anda yakin ingin{' '}
              <strong>
                {togglingMethod.is_active ? 'menonaktifkan' : 'mengaktifkan'}
              </strong>{' '}
              rekening <strong>&quot;{togglingMethod.bank_name} - {togglingMethod.account_number}&quot;</strong>?
            </span>
          }
          confirmText={
            togglingMethod.is_active ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan'
          }
        />
      )}

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 3: KONFIRMASI HAPUS REKENING */}
      {/* ============================================================================== */}
      {deletingMethod && (
        <ConfirmModal
          isOpen={!!deletingMethod}
          onClose={() => setDeletingMethod(null)}
          onConfirm={handleConfirmDelete}
          isLoading={isPending}
          variant="danger"
          title="Hapus Metode Pembayaran?"
          message={
            <span>
              Tindakan ini akan menghapus rekening{' '}
              <strong>&quot;{deletingMethod.bank_name} ({deletingMethod.account_number})&quot;</strong>. Jika rekening ini sudah memiliki riwayat donasi umat, penghapusan akan dicegah demi integritas pembukuan keuangan.
            </span>
          }
          confirmText="Ya, Hapus"
        />
      )}

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 4: POPUP PREVIEW QRIS */}
      {/* ============================================================================== */}
      {viewingQrMethod && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
          onClick={() => setViewingQrMethod(null)}
        >
          <div
            className="relative max-w-sm w-full bg-surface rounded-3xl overflow-hidden border border-border-subtle shadow-2xl p-6 text-center space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-cetiya-blue" />
                <h3 className="font-serif text-base font-bold text-cetiya-blue-dark">
                  {viewingQrMethod.bank_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingQrMethod(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-white rounded-2xl border border-border-subtle inline-block shadow-inner">
              {viewingQrMethod.qr_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={viewingQrMethod.qr_image_url}
                  alt={`QRIS ${viewingQrMethod.bank_name}`}
                  className="w-56 h-56 object-contain mx-auto"
                />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-zinc-400 text-xs">
                  Gambar QRIS tidak tersedia
                </div>
              )}
            </div>

            <div className="text-xs text-foreground/80 space-y-0.5">
              <span className="block font-semibold">{viewingQrMethod.account_holder}</span>
              <span className="block font-mono text-zinc-500">{viewingQrMethod.account_number}</span>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setViewingQrMethod(null)}
                className="w-full py-2.5 rounded-xl bg-surface-muted hover:bg-border-subtle text-foreground text-xs font-semibold transition-colors cursor-pointer"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
