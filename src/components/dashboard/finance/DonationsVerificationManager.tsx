'use client'

import { useState, useMemo, useTransition } from 'react'
import Image from 'next/image'
import type { EnrichedDonationRow } from '@/lib/finance/actions'
import { verifyDonationAction } from '@/lib/finance/actions'
import { formatCurrency, formatDateTimeIndo, formatDateIndo } from '@/lib/finance/utils'
import type { DonationStatus } from '@/types/database'
import { toast } from 'sonner'
import {
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Eye,
  AlertCircle,
  FileText,
  User,
  CreditCard,
  HeartHandshake,
  Calendar,
  X,
  History,
  ShieldAlert,
} from 'lucide-react'

interface DonationsVerificationManagerProps {
  initialDonations: EnrichedDonationRow[]
  initialSearch?: string
}

const ITEMS_PER_PAGE = 20

export function DonationsVerificationManager({
  initialDonations,
  initialSearch = '',
}: DonationsVerificationManagerProps) {
  const [donations, setDonations] = useState<EnrichedDonationRow[]>(initialDonations)
  const [search, setSearch] = useState(initialSearch)
  const [statusFilter, setStatusFilter] = useState<'ALL' | DonationStatus>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Modals & Inspection State
  const [inspectingDonation, setInspectingDonation] = useState<EnrichedDonationRow | null>(null)
  const [rejectingDonation, setRejectingDonation] = useState<EnrichedDonationRow | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')

  const [isPending, startTransition] = useTransition()

  // Filter & Search Logic
  const filteredDonations = useMemo(() => {
    return donations.filter((item) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.reference_number.toLowerCase().includes(q) ||
        item.donor_name.toLowerCase().includes(q) ||
        (item.donor_phone && item.donor_phone.toLowerCase().includes(q)) ||
        (item.campaign && item.campaign.title.toLowerCase().includes(q))

      const matchesStatus =
        statusFilter === 'ALL' ? true : item.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [donations, search, statusFilter])

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredDonations.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedDonations = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredDonations.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredDonations, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (val: 'ALL' | DonationStatus) => {
    setStatusFilter(val)
    setCurrentPage(1)
  }

  // Handle Verify Confirmation
  const handleConfirmVerify = (donation: EnrichedDonationRow) => {
    const toastId = toast.loading('Memverifikasi donasi...')
    startTransition(async () => {
      try {
        const res = await verifyDonationAction(donation.id, 'VERIFIED')
        if (res.success) {
          // Update local state immediately
          setDonations((prev) =>
            prev.map((d) =>
              d.id === donation.id
                ? {
                    ...d,
                    status: 'VERIFIED',
                    verified_at: new Date().toISOString(),
                  }
                : d
            )
          )
          toast.success(res.message, { id: toastId })
          if (inspectingDonation?.id === donation.id) {
            setInspectingDonation(null)
          }
        } else {
          toast.error(res.message, { id: toastId })
        }
      } catch (err: any) {
        const msg = err?.message || 'Terjadi kesalahan sistem.'
        toast.error(msg, { id: toastId })
      }
    })
  }

  // Handle Reject Confirmation with Mandatory Reason
  const handleConfirmReject = () => {
    if (!rejectingDonation) return
    const reason = rejectionReason.trim()
    if (!reason) {
      toast.error('Alasan penolakan donasi wajib diisi.')
      return
    }

    const toastId = toast.loading('Menolak verifikasi donasi...')
    startTransition(async () => {
      try {
        const res = await verifyDonationAction(rejectingDonation.id, 'REJECTED', reason)
        if (res.success) {
          setDonations((prev) =>
            prev.map((d) =>
              d.id === rejectingDonation.id
                ? {
                    ...d,
                    status: 'REJECTED',
                    verified_at: new Date().toISOString(),
                  }
                : d
            )
          )
          toast.warning(res.message, { id: toastId })
          setRejectingDonation(null)
          setRejectionReason('')
          if (inspectingDonation?.id === rejectingDonation.id) {
            setInspectingDonation(null)
          }
        } else {
          toast.error(res.message, { id: toastId })
        }
      } catch (err: any) {
        const msg = err?.message || 'Terjadi kesalahan sistem.'
        toast.error(msg, { id: toastId })
      }
    })
  }

  const getStatusBadge = (status: DonationStatus) => {
    switch (status) {
      case 'PENDING_VERIFICATION':
        return {
          label: 'Menunggu Verifikasi',
          style: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: Clock,
        }
      case 'VERIFIED':
        return {
          label: 'Terverifikasi (Valid)',
          style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          icon: CheckCircle2,
        }
      case 'REJECTED':
        return {
          label: 'Ditolak',
          style: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: XCircle,
        }
      case 'CANCELLED':
        return {
          label: 'Dibatalkan',
          style: 'bg-zinc-100 text-zinc-600 border-zinc-200',
          icon: XCircle,
        }
    }
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold tracking-wide uppercase border border-amber-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Modul Verifikasi Donasi
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Antrean & Riwayat Verifikasi Donasi
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Cocokkan bukti transfer rekening dengan mutasi bank penerima resmi Cetiya Aryavamsa sebelum dinyatakan berhasil.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari referensi, donatur, atau nomor HP..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-cetiya-blue/20 focus:border-cetiya-blue transition-all"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {[
            { id: 'ALL', label: 'Semua Status' },
            { id: 'PENDING_VERIFICATION', label: 'Menunggu' },
            { id: 'VERIFIED', label: 'Terverifikasi' },
            { id: 'REJECTED', label: 'Ditolak' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleStatusFilterChange(tab.id as any)}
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
              onClick={() => handleSearchChange('')}
              className="px-2.5 py-1.5 rounded-xl text-xs text-rose-600 hover:bg-rose-50 border border-transparent transition-colors cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Main Table Container (Desktop) & Cards (Mobile) */}
      <div className="rounded-2xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
        {paginatedDonations.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Clock className="w-8 h-8 text-zinc-300 mx-auto" />
            <p className="text-sm font-semibold text-foreground">Tidak Ada Data Donasi</p>
            <p className="text-xs text-zinc-500">
              {search || statusFilter !== 'ALL'
                ? 'Tidak ditemukan donasi yang cocok dengan kriteria pencarian Anda.'
                : 'Belum ada antrean donasi yang diajukan oleh umat.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-surface-muted/50 border-b border-border-subtle text-foreground/70 uppercase font-semibold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-3 w-12 text-center">No</th>
                    <th className="py-3 px-4">Ref & Tanggal</th>
                    <th className="py-3 px-4">Donatur</th>
                    <th className="py-3 px-4">Program & Rekening</th>
                    <th className="py-3 px-4 text-right">Nominal (Rp)</th>
                    <th className="py-3 px-4 text-center">Bukti Transfer</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {paginatedDonations.map((item, index) => {
                    const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
                    const badge = getStatusBadge(item.status)
                    const IconComponent = badge.icon

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-surface-muted/30 transition-colors"
                      >
                        {/* No Urut */}
                        <td className="py-3.5 px-3 text-center text-zinc-400 font-mono text-[11px]">
                          {rowNumber}
                        </td>

                        {/* Ref & Tanggal */}
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-semibold text-xs text-cetiya-blue-dark block">
                            {item.reference_number}
                          </span>
                          <span className="text-[11px] text-zinc-500 block mt-0.5">
                            {formatDateTimeIndo(item.submitted_at)}
                          </span>
                        </td>

                        {/* Donatur */}
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-foreground block">
                            {item.donor_name}
                          </span>
                          {item.donor_phone && (
                            <span className="text-[11px] text-zinc-500 block font-mono">
                              {item.donor_phone}
                            </span>
                          )}
                        </td>

                        {/* Program & Rekening */}
                        <td className="py-3.5 px-4 max-w-[220px]">
                          <span className="font-medium text-foreground block truncate">
                            {item.campaign?.title || 'Dana Kebajikan Umum'}
                          </span>
                          <span className="text-[11px] text-zinc-500 block truncate">
                            {item.payment_method?.bank_name} &bull; {item.payment_method?.account_number}
                          </span>
                        </td>

                        {/* Nominal */}
                        <td className="py-3.5 px-4 text-right">
                          <span className="font-bold text-sm text-cetiya-blue-dark">
                            {formatCurrency(item.amount)}
                          </span>
                        </td>

                        {/* Bukti Transfer Thumbnail */}
                        <td className="py-3.5 px-4 text-center">
                          {item.proof_display_url ? (
                            <button
                              type="button"
                              onClick={() => setInspectingDonation(item)}
                              className="relative inline-block w-10 h-10 rounded-lg overflow-hidden border border-border-subtle hover:ring-2 hover:ring-cetiya-blue transition-all cursor-pointer group"
                              title="Klik untuk melihat bukti transfer lengkap"
                            >
                              <Image
                                src={item.proof_display_url}
                                alt="Bukti Transfer"
                                fill
                                className="object-cover group-hover:scale-110 transition-transform"
                                unoptimized
                              />
                            </button>
                          ) : (
                            <span className="text-[11px] text-zinc-400 italic">Tanpa File</span>
                          )}
                        </td>

                        {/* Status Badge */}
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.style}`}
                          >
                            <IconComponent className="w-3.5 h-3.5 shrink-0" />
                            {badge.label}
                          </span>
                        </td>

                        {/* Tindakan */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setInspectingDonation(item)}
                              className="p-1.5 rounded-lg text-zinc-600 hover:bg-surface-muted hover:text-cetiya-blue transition-colors cursor-pointer"
                              title="Tinjau Rincian Donasi"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {item.status === 'PENDING_VERIFICATION' && (
                              <>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => handleConfirmVerify(item)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                                  title="Verifikasi Donasi (Valid)"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Valid</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => {
                                    setRejectingDonation(item)
                                    setRejectionReason('')
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-[11px] transition-all cursor-pointer disabled:opacity-50"
                                  title="Tolak Donasi"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>Tolak</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-border-subtle">
              {paginatedDonations.map((item) => {
                const badge = getStatusBadge(item.status)
                const IconComponent = badge.icon

                return (
                  <div key={item.id} className="p-4 space-y-3 font-sans">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="font-mono text-xs font-semibold text-cetiya-blue-dark">
                          {item.reference_number}
                        </span>
                        <div className="font-bold text-sm text-foreground">
                          {item.donor_name}
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.style}`}
                      >
                        <IconComponent className="w-3 h-3" />
                        {badge.label}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-surface-muted/40 border border-border-subtle flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[11px] text-zinc-500 block">Nominal Donasi:</span>
                        <span className="font-bold text-cetiya-blue-dark text-sm">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-zinc-500 block">Tanggal:</span>
                        <span className="text-[11px] font-medium text-foreground">
                          {formatDateIndo(item.submitted_at)}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-zinc-500 space-y-0.5">
                      <div>
                        <strong>Program:</strong> {item.campaign?.title || 'Dana Kebajikan Umum'}
                      </div>
                      <div>
                        <strong>Rekening:</strong> {item.payment_method?.bank_name} &bull; {item.payment_method?.account_number}
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-2 border-t border-border-subtle">
                      <button
                        type="button"
                        onClick={() => setInspectingDonation(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border-subtle bg-surface text-xs font-semibold text-zinc-700 hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Tinjau Bukti</span>
                      </button>

                      {item.status === 'PENDING_VERIFICATION' && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => {
                              setRejectingDonation(item)
                              setRejectionReason('')
                            }}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Tolak
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleConfirmVerify(item)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Verifikasi
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* ============================================================================== */}
            {/* Responsive Pagination Bar */}
            {/* ============================================================================== */}
            <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
              <div className="text-xs text-foreground/70 text-center sm:text-left">
                {filteredDonations.length === 0 ? (
                  <span>0 donasi</span>
                ) : (
                  <span>
                    Menampilkan{' '}
                    <strong className="text-foreground font-semibold">
                      {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredDonations.length)}
                    </strong>{' '}
                    dari{' '}
                    <strong className="text-foreground font-semibold">{filteredDonations.length}</strong>{' '}
                    donasi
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
          </>
        )}
      </div>

      {/* ============================================================================== */}
      {/* Detail / Inspection Modal with Private Storage Proof Viewer */}
      {/* ============================================================================== */}
      {inspectingDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-3xl rounded-3xl bg-surface border border-border-subtle shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-border-subtle flex items-center justify-between bg-surface-muted/30">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cetiya-blue/10 text-cetiya-blue">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-cetiya-blue-dark">
                    Tinjauan Donasi: {inspectingDonation.reference_number}
                  </h3>
                  <span className="text-xs text-zinc-500 font-sans">
                    Diajukan pada {formatDateTimeIndo(inspectingDonation.submitted_at)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingDonation(null)}
                className="p-2 rounded-xl text-zinc-400 hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs sm:text-sm font-sans">
              {/* Donor & Campaign Information Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Donor Details Card */}
                <div className="p-4 rounded-2xl bg-surface-muted/30 border border-border-subtle space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cetiya-blue-dark">
                    <User className="w-4 h-4 text-cetiya-blue" />
                    <span>Identitas Donatur</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div>
                      <span className="text-zinc-500">Nama:</span>{' '}
                      <strong className="text-foreground">{inspectingDonation.donor_name}</strong>
                    </div>
                    {inspectingDonation.donor_phone && (
                      <div>
                        <span className="text-zinc-500">No. WhatsApp/HP:</span>{' '}
                        <span className="font-mono text-foreground">{inspectingDonation.donor_phone}</span>
                      </div>
                    )}
                    {inspectingDonation.donor_email && (
                      <div>
                        <span className="text-zinc-500">Email:</span>{' '}
                        <span className="text-foreground">{inspectingDonation.donor_email}</span>
                      </div>
                    )}
                    {inspectingDonation.user_note && (
                      <div className="pt-2 border-t border-border-subtle text-foreground/80 italic">
                        &quot;{inspectingDonation.user_note}&quot;
                      </div>
                    )}
                  </div>
                </div>

                {/* Transfer & Destination Card */}
                <div className="p-4 rounded-2xl bg-surface-muted/30 border border-border-subtle space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cetiya-blue-dark">
                    <CreditCard className="w-4 h-4 text-cetiya-blue" />
                    <span>Rincian Program & Nominal</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div>
                      <span className="text-zinc-500">Program:</span>{' '}
                      <strong className="text-foreground">{inspectingDonation.campaign?.title || 'Dana Umum'}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500">Rekening Tujuan:</span>{' '}
                      <span className="text-foreground">
                        {inspectingDonation.payment_method?.bank_name} - {inspectingDonation.payment_method?.account_number} (A/N {inspectingDonation.payment_method?.account_holder})
                      </span>
                    </div>
                    <div className="pt-1">
                      <span className="text-zinc-500 block">Nominal Dana Punna:</span>
                      <span className="font-serif text-xl font-bold text-cetiya-blue-dark">
                        {formatCurrency(inspectingDonation.amount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Transfer Proof Image Viewer */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-zinc-500" />
                    Bukti Transfer Rekening (Supabase Storage Privat)
                  </span>
                  {inspectingDonation.proof_display_url && (
                    <a
                      href={inspectingDonation.proof_display_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-cetiya-blue hover:underline font-semibold"
                    >
                      <span>Buka Gambar Asli</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <div className="relative w-full h-80 rounded-2xl bg-zinc-900 border border-border-subtle overflow-hidden flex items-center justify-center">
                  {inspectingDonation.proof_display_url ? (
                    <Image
                      src={inspectingDonation.proof_display_url}
                      alt="Bukti Transfer Donasi"
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  ) : (
                    <div className="text-center text-zinc-400 text-xs">
                      Tidak ada file bukti transfer terlampir.
                    </div>
                  )}
                </div>
              </div>

              {/* Verification Audit History Trail */}
              {inspectingDonation.verifications && inspectingDonation.verifications.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-border-subtle">
                  <span className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                    <History className="w-4 h-4 text-purple-600" />
                    Riwayat Jejak Verifikasi (Audit Trail)
                  </span>
                  <div className="space-y-1.5">
                    {inspectingDonation.verifications.map((v) => (
                      <div
                        key={v.id}
                        className="p-2.5 rounded-xl bg-surface-muted/40 border border-border-subtle text-xs flex items-start justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground">
                              {v.verifier?.full_name || 'Bendahara / Admin'}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600">
                              {v.previous_status} &rarr; {v.new_status}
                            </span>
                          </div>
                          {v.notes && (
                            <p className="text-zinc-600 dark:text-zinc-400 italic">
                              Catatan: &quot;{v.notes}&quot;
                            </p>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-400 shrink-0">
                          {formatDateTimeIndo(v.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer with Verification Actions */}
            <div className="p-5 border-t border-border-subtle bg-surface-muted/30 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setInspectingDonation(null)}
                className="px-4 py-2 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
              >
                Tutup
              </button>

              {inspectingDonation.status === 'PENDING_VERIFICATION' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setRejectingDonation(inspectingDonation)
                      setRejectionReason('')
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Tolak Donasi</span>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleConfirmVerify(inspectingDonation)}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isPending ? 'Memproses...' : 'Setujui Donasi (Valid)'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================================== */}
      {/* Rejection Modal with Mandatory Reason */}
      {/* ============================================================================== */}
      {rejectingDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-surface border border-border-subtle shadow-2xl p-6 space-y-4 font-sans">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark">
                  Tolak Pengajuan Donasi
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Ref: <span className="font-mono font-semibold">{rejectingDonation.reference_number}</span> &bull; {rejectingDonation.donor_name}
                </p>
              </div>
            </div>

            <p className="text-xs text-foreground/75 leading-relaxed">
              Sesuai PRD, penolakan donasi <strong>wajib menyertakan alasan</strong> yang jelas (misalnya: nominal tidak cocok dengan mutasi, bukti transfer buram/palsu, atau rekening tujuan salah).
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Alasan Penolakan <span className="text-rose-600">*</span>
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Contoh: Bukti transfer buram dan tidak terbaca jelas, mohon kirim ulang tangkapan layar asli..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejectingDonation(null)
                  setRejectionReason('')
                }}
                className="px-4 py-2 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isPending || !rejectionReason.trim()}
                onClick={handleConfirmReject}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" />
                <span>{isPending ? 'Menolak...' : 'Konfirmasi Penolakan'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
