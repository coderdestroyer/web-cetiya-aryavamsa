'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { UserDonationItem, UserDonationStats } from '@/lib/user-donations/actions'
import type { DonationStatus } from '@/types/database'
import {
  Heart,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  Eye,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Calendar,
  X,
  FileText,
  AlertCircle,
  HelpCircle,
  History,
  ArrowRight,
  PlusCircle,
  ShieldCheck,
  QrCode,
  ZoomIn,
} from 'lucide-react'
import { QrCodeModal } from '@/components/donation/QrCodeModal'

interface UserDonationsManagerProps {
  initialDonations: UserDonationItem[]
  stats: UserDonationStats
  isDonationEnabled?: boolean
}

const ITEMS_PER_PAGE = 10

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val)
}

function formatDateTimeIndo(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB'
  } catch {
    return dateStr
  }
}

export function UserDonationsManager({ initialDonations, stats, isDonationEnabled = true }: UserDonationsManagerProps) {
  const [donations] = useState<UserDonationItem[]>(initialDonations)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | DonationStatus>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  const [inspectingDonation, setInspectingDonation] = useState<UserDonationItem | null>(null)
  const [qrModalData, setQrModalData] = useState<{
    bankName: string
    accountNumber: string
    accountHolder: string
    qrImageUrl: string
  } | null>(null)

  // Filter & Search Logic
  const filteredDonations = useMemo(() => {
    return donations.filter((item) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.reference_number.toLowerCase().includes(q) ||
        item.donor_name.toLowerCase().includes(q) ||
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

  const getStatusBadge = (status: DonationStatus) => {
    switch (status) {
      case 'PENDING_VERIFICATION':
        return {
          label: 'Menunggu Verifikasi',
          style: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: Clock,
          desc: 'Bukti transfer sedang ditinjau oleh Bendahara Cetiya.',
        }
      case 'VERIFIED':
        return {
          label: 'Terverifikasi (Sah)',
          style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          icon: CheckCircle2,
          desc: 'Dana telah diverifikasi masuk ke rekening dan tercatat di Buku Kas.',
        }
      case 'REJECTED':
        return {
          label: 'Ditolak',
          style: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: XCircle,
          desc: 'Pengajuan donasi tidak sesuai dengan mutasi bank / rekening.',
        }
      case 'CANCELLED':
        return {
          label: 'Dibatalkan',
          style: 'bg-zinc-100 text-zinc-600 border-zinc-200',
          icon: XCircle,
          desc: 'Pengajuan donasi dibatalkan.',
        }
    }
  }

  return (
    <div className="space-y-6 font-sans">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
            <Heart className="w-3.5 h-3.5 text-aryavamsa-gold" />
            Dana Paramita & Riwayat Saya
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Riwayat Donasi Saya
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Pantau status verifikasi dana punna yang telah Anda salurkan untuk mendukung Cetiya Aryavamsa secara transparan.
          </p>
        </div>

        {isDonationEnabled && (
          <Link
            href="/donasi"
            className="inline-flex items-center justify-center gap-2 px-4.5 py-2.5 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white text-xs font-semibold shadow-sm transition-all shrink-0 cursor-pointer active:scale-98"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Salurkan Donasi Baru</span>
          </Link>
        )}
      </div>

      {/* 2. Stats Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] text-foreground/60 uppercase font-semibold tracking-wider block mb-1">
              Total Pengajuan
            </span>
            <span className="text-xl sm:text-2xl font-bold text-cetiya-blue-dark">
              {stats.totalCount}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-cetiya-blue/10 text-cetiya-blue">
            <Heart className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] text-foreground/60 uppercase font-semibold tracking-wider block mb-1">
              Menunggu Verifikasi
            </span>
            <span className="text-xl sm:text-2xl font-bold text-amber-600">
              {stats.pendingCount}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] text-foreground/60 uppercase font-semibold tracking-wider block mb-1">
              Sah Terverifikasi
            </span>
            <span className="text-xl sm:text-2xl font-bold text-emerald-600">
              {stats.verifiedCount}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] text-foreground/60 uppercase font-semibold tracking-wider block mb-1">
              Total Dana Sah
            </span>
            <span className="text-sm sm:text-base font-bold text-aryavamsa-gold-dark truncate block">
              {formatCurrency(stats.totalAmountVerified)}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-aryavamsa-gold-pale text-buddha-bronze">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari referensi atau nama donatur..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/40 focus:border-aryavamsa-gold transition-all"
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

      {/* 4. Main Donations Table & Cards */}
      <div className="rounded-2xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
        {paginatedDonations.length === 0 ? (
          /* Empty State as required by PRD Section 36 */
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-aryavamsa-gold-pale text-aryavamsa-gold-dark flex items-center justify-center mx-auto">
              <Heart className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                Anda belum memiliki riwayat donasi.
              </p>
              <p className="text-xs text-foreground/60 max-w-sm mx-auto">
                {search || statusFilter !== 'ALL'
                  ? 'Tidak ada donasi yang cocok dengan kata kunci atau filter status yang dipilih.'
                  : 'Mari salurkan dana kebajikan Anda demi kelestarian Buddhasasana dan pemeliharaan dhammasala Cetiya.'}
              </p>
            </div>
            {isDonationEnabled && (
              <div className="pt-2">
                <Link
                  href="/donasi"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white text-xs font-semibold transition-all shadow-xs"
                >
                  <span>Lihat Program Donasi Tersedia</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-surface-muted/50 border-b border-border-subtle text-foreground/70 uppercase font-semibold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Ref & Tanggal</th>
                    <th className="py-3 px-4">Program Donasi</th>
                    <th className="py-3 px-4">Atas Nama</th>
                    <th className="py-3 px-4 text-right">Nominal</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Rincian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {paginatedDonations.map((item) => {
                    const badge = getStatusBadge(item.status)
                    const IconComponent = badge.icon

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-surface-muted/30 transition-colors"
                      >
                        {/* Ref & Tanggal */}
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-semibold text-xs text-cetiya-blue-dark block">
                            {item.reference_number}
                          </span>
                          <span className="text-[11px] text-foreground/60 block mt-0.5">
                            {formatDateTimeIndo(item.submitted_at)}
                          </span>
                        </td>

                        {/* Program */}
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-foreground block max-w-xs truncate">
                            {item.campaign?.title || 'Dana Kebajikan Umum'}
                          </span>
                          {item.payment_method && (
                            <span className="text-[11px] text-foreground/60 block truncate">
                              Via {item.payment_method.bank_name}
                            </span>
                          )}
                        </td>

                        {/* Atas Nama */}
                        <td className="py-3.5 px-4 text-foreground/80 font-medium">
                          {item.donor_name}
                        </td>

                        {/* Nominal */}
                        <td className="py-3.5 px-4 text-right">
                          <span className="font-serif text-sm font-bold text-cetiya-blue-dark">
                            {formatCurrency(item.amount)}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.style}`}
                          >
                            <IconComponent className="w-3 h-3 shrink-0" />
                            <span>{badge.label}</span>
                          </span>
                        </td>

                        {/* Rincian CTA */}
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setInspectingDonation(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border-subtle hover:bg-surface-muted text-xs font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-all cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden divide-y divide-border-subtle">
              {paginatedDonations.map((item) => {
                const badge = getStatusBadge(item.status)
                const IconComponent = badge.icon

                return (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-semibold text-cetiya-blue-dark block">
                          {item.reference_number}
                        </span>
                        <span className="text-[11px] text-foreground/60">
                          {formatDateTimeIndo(item.submitted_at)}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${badge.style}`}
                      >
                        <IconComponent className="w-3 h-3" />
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-foreground">
                        {item.campaign?.title || 'Dana Kebajikan Umum'}
                      </div>
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="text-foreground/65">Atas Nama: {item.donor_name}</span>
                        <strong className="font-serif text-sm font-bold text-cetiya-blue-dark">
                          {formatCurrency(item.amount)}
                        </strong>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setInspectingDonation(item)}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-surface-muted border border-border-subtle text-xs font-semibold text-cetiya-blue"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Lihat Rincian & Bukti Transfer</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/65">
                <div>
                  Menampilkan{' '}
                  <span className="font-semibold text-foreground">
                    {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}
                  </span>{' '}
                  sampai{' '}
                  <span className="font-semibold text-foreground">
                    {Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredDonations.length)}
                  </span>{' '}
                  dari <span className="font-semibold text-foreground">{filteredDonations.length}</span>{' '}
                  donasi
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeCurrentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-border-subtle hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="px-3 py-1 rounded-lg bg-surface-muted font-semibold text-foreground">
                    {safeCurrentPage} / {totalPages}
                  </div>

                  <button
                    type="button"
                    disabled={safeCurrentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-lg border border-border-subtle hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* 5. Detail / Inspection Modal */}
      {inspectingDonation && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-3xl bg-surface border border-border-subtle shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-border-subtle flex items-center justify-between bg-surface-muted/30">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-cetiya-blue-dark">
                    Detail Donasi: {inspectingDonation.reference_number}
                  </h3>
                  <span className="text-xs text-foreground/60 font-sans">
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
              {/* Status Explanation Banner */}
              {(() => {
                const b = getStatusBadge(inspectingDonation.status)
                const Icon = b.icon
                return (
                  <div className={`p-4 rounded-2xl border flex items-start gap-3 ${b.style}`}>
                    <Icon className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <strong className="block text-xs uppercase tracking-wide">{b.label}</strong>
                      <p className="text-xs leading-relaxed">{b.desc}</p>
                    </div>
                  </div>
                )
              })()}

              {/* Information Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Details */}
                <div className="p-4 rounded-2xl bg-surface-muted/30 border border-border-subtle space-y-2">
                  <span className="text-[11px] font-bold text-cetiya-blue-dark uppercase tracking-wider block">
                    Informasi Penyaluran
                  </span>
                  <div className="space-y-1 text-xs">
                    <div>
                      <span className="text-foreground/60">Program:</span>{' '}
                      <strong className="text-foreground">
                        {inspectingDonation.campaign?.title || 'Dana Kebajikan Umum'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-foreground/60">Atas Nama:</span>{' '}
                      <strong className="text-foreground">{inspectingDonation.donor_name}</strong>
                    </div>
                    {inspectingDonation.donor_phone && (
                      <div>
                        <span className="text-foreground/60">No. Kontak:</span>{' '}
                        <span className="font-mono text-foreground">{inspectingDonation.donor_phone}</span>
                      </div>
                    )}
                    {inspectingDonation.user_note && (
                      <div className="pt-2 border-t border-border-subtle italic text-foreground/80">
                        &quot;{inspectingDonation.user_note}&quot;
                      </div>
                    )}
                  </div>
                </div>

                {/* Amount & Bank */}
                <div className="p-4 rounded-2xl bg-surface-muted/30 border border-border-subtle space-y-2">
                  <span className="text-[11px] font-bold text-cetiya-blue-dark uppercase tracking-wider block">
                    Tujuan & Nominal
                  </span>
                  <div className="space-y-1 text-xs">
                    <div>
                      <span className="text-foreground/60">Rekening Tujuan:</span>{' '}
                      <span className="text-foreground">
                        {inspectingDonation.payment_method?.bank_name}
                      </span>
                    </div>
                    <div>
                      <span className="text-foreground/60">No. Rekening:</span>{' '}
                      <span className="font-mono text-foreground">
                        {inspectingDonation.payment_method?.account_number}
                      </span>
                    </div>

                    {inspectingDonation.payment_method?.qr_image_url && (
                      <div className="pt-2 border-t border-border-subtle flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs text-foreground/80">
                          <QrCode className="w-4 h-4 text-aryavamsa-gold-dark" />
                          <span className="font-semibold text-cetiya-blue-dark">QRIS Tersedia</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setQrModalData({
                            bankName: inspectingDonation.payment_method!.bank_name,
                            accountNumber: inspectingDonation.payment_method!.account_number,
                            accountHolder: inspectingDonation.payment_method!.account_holder,
                            qrImageUrl: inspectingDonation.payment_method!.qr_image_url!,
                          })}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface border border-border-subtle text-xs font-semibold text-cetiya-blue hover:text-cetiya-blue-dark hover:bg-surface-muted transition-colors cursor-pointer shadow-2xs"
                        >
                          <ZoomIn className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                          <span>Perbesar QRIS</span>
                        </button>
                      </div>
                    )}

                    <div className="pt-1">
                      <span className="text-foreground/60 block">Nominal Donasi:</span>
                      <span className="font-serif text-xl font-bold text-aryavamsa-gold-dark">
                        {formatCurrency(inspectingDonation.amount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Transfer Proof Viewer */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-zinc-500" />
                    Bukti Transfer yang Dilampirkan
                  </span>
                  {inspectingDonation.proof_display_url && (
                    <a
                      href={inspectingDonation.proof_display_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-cetiya-blue hover:underline font-semibold"
                    >
                      <span>Buka Gambar Penuh</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <div className="relative w-full h-72 rounded-2xl bg-zinc-900 border border-border-subtle overflow-hidden flex items-center justify-center">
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

              {/* Verifications Notes if Rejected */}
              {inspectingDonation.verifications && inspectingDonation.verifications.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-border-subtle">
                  <span className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                    <History className="w-4 h-4 text-purple-600" />
                    Catatan dari Bendahara Cetiya
                  </span>
                  <div className="space-y-1.5">
                    {inspectingDonation.verifications.map((v) => (
                      <div
                        key={v.id}
                        className="p-3 rounded-xl bg-surface-muted/40 border border-border-subtle text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] text-foreground/60">
                          <span className="font-semibold">
                            Status diubah: {v.previous_status} &rarr; {v.new_status}
                          </span>
                          <span>{formatDateTimeIndo(v.created_at)}</span>
                        </div>
                        {v.notes && (
                          <p className="text-foreground/80 font-medium">
                            &quot;{v.notes}&quot;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-border-subtle bg-surface-muted/30 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setInspectingDonation(null)}
                className="px-5 py-2 rounded-xl bg-surface border border-border-subtle text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Popup QR Code Preview */}
      {qrModalData && (
        <QrCodeModal
          isOpen={Boolean(qrModalData)}
          onClose={() => setQrModalData(null)}
          bankName={qrModalData.bankName}
          accountNumber={qrModalData.accountNumber}
          accountHolder={qrModalData.accountHolder}
          qrImageUrl={qrModalData.qrImageUrl}
        />
      )}
    </div>
  )
}
