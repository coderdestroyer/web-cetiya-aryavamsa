'use client'

import { useState, useMemo, useTransition } from 'react'
import type {
  EnrichedFinancialTransactionRow,
  FinancialCategoryRow,
} from '@/lib/finance/actions'
import {
  saveManualIncomeAction,
  saveFinancialCategoryAction,
} from '@/lib/finance/actions'
import { formatCurrency, formatDateIndo } from '@/lib/finance/utils'
import { toast } from 'sonner'
import {
  Search,
  Plus,
  TrendingUp,
  Receipt,
  Tag,
  Calendar,
  FileText,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Building,
  HeartHandshake,
} from 'lucide-react'

interface IncomeManagerProps {
  initialTransactions: EnrichedFinancialTransactionRow[]
  categories: FinancialCategoryRow[]
}

const ITEMS_PER_PAGE = 20

export function IncomeManager({
  initialTransactions,
  categories: initialCategories,
}: IncomeManagerProps) {
  const [transactions, setTransactions] = useState<EnrichedFinancialTransactionRow[]>(initialTransactions)
  const [categories, setCategories] = useState<FinancialCategoryRow[]>(initialCategories)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Modals
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)

  const [isPending, startTransition] = useTransition()

  // Filtered categories for PEMASUKAN
  const incomeCategories = useMemo(() => {
    return categories.filter((c) => c.type === 'PEMASUKAN')
  }, [categories])

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        tx.transaction_number.toLowerCase().includes(q) ||
        tx.description.toLowerCase().includes(q) ||
        (tx.donation?.donor_name && tx.donation.donor_name.toLowerCase().includes(q)) ||
        (tx.donation?.reference_number && tx.donation.reference_number.toLowerCase().includes(q))

      const matchesCategory =
        selectedCategory === 'ALL' ? true : tx.category_id === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [transactions, search, selectedCategory])

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedTransactions = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredTransactions, safeCurrentPage])

  const totalIncomeSum = useMemo(() => {
    return transactions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)
  }, [transactions])

  // Handle Save Manual Income
  const handleSaveIncomeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const toastId = toast.loading('Menyimpan pencatatan pemasukan...')
    startTransition(async () => {
      try {
        const res = await saveManualIncomeAction(formData)
        if (res.success && res.transaction) {
          const newTx: EnrichedFinancialTransactionRow = {
            ...res.transaction,
            amount: Number(res.transaction.amount) || 0,
            category: categories.find((c) => c.id === res.transaction.category_id) || null,
          }
          setTransactions((prev) => [newTx, ...prev])
          setIsIncomeModalOpen(false)
          toast.success(res.message, { id: toastId })
        } else {
          toast.error(res.message, { id: toastId })
        }
      } catch (err: any) {
        toast.error(err?.message || 'Gagal menyimpan transaksi.', { id: toastId })
      }
    })
  }

  // Handle Save Category
  const handleSaveCategorySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('type', 'PEMASUKAN')

    const toastId = toast.loading('Menyimpan kategori pemasukan...')
    startTransition(async () => {
      try {
        const res = await saveFinancialCategoryAction(formData)
        if (res.success && res.category) {
          setCategories((prev) => {
            const idx = prev.findIndex((c) => c.id === res.category.id)
            if (idx >= 0) {
              const next = [...prev]
              next[idx] = res.category
              return next
            }
            return [...prev, res.category]
          })
          setIsCategoryModalOpen(false)
          toast.success(res.message, { id: toastId })
        } else {
          toast.error(res.message, { id: toastId })
        }
      } catch (err: any) {
        toast.error(err?.message || 'Gagal menyimpan kategori.', { id: toastId })
      }
    })
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold tracking-wide uppercase border border-emerald-200">
            <TrendingUp className="w-3.5 h-3.5" />
            Pembukuan Kas Masuk
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Pencatatan Pemasukan Kas Cetiya
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Rekapitulasi penerimaan donasi terverifikasi, kotak amal Dhammasala, serta dana kebajikan tunai.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => setIsCategoryModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-semibold text-zinc-700 shadow-2xs transition-all cursor-pointer"
          >
            <Tag className="w-4 h-4 text-zinc-500" />
            <span>Kategori Pemasukan</span>
          </button>
          <button
            type="button"
            onClick={() => setIsIncomeModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer group"
          >
            <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>Catat Pemasukan Manual</span>
          </button>
        </div>
      </div>

      {/* Summary Box */}
      <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-zinc-500 block">Total Akumulasi Pemasukan:</span>
            <span className="font-serif text-xl sm:text-2xl font-bold text-emerald-700">
              {formatCurrency(totalIncomeSum)}
            </span>
          </div>
        </div>

        <div className="text-xs text-zinc-500">
          <span>{transactions.length} Total Transaksi Terdata</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Cari nomor transaksi, deskripsi, donatur..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
          />
        </div>

        {/* Category Filter Select */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 shrink-0">Kategori:</span>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value)
              setCurrentPage(1)
            }}
            className="px-3 py-2 text-xs rounded-xl bg-surface border border-border-subtle text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            <option value="ALL">Semua Kategori Pemasukan</option>
            {incomeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="rounded-2xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
        {paginatedTransactions.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Receipt className="w-8 h-8 text-zinc-300 mx-auto" />
            <p className="text-sm font-semibold text-foreground">Tidak Ada Catatan Pemasukan</p>
            <p className="text-xs text-zinc-500">
              {search || selectedCategory !== 'ALL'
                ? 'Tidak ditemukan transaksi yang cocok dengan kriteria filter.'
                : 'Belum ada transaksi pemasukan yang tercatat di sistem.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-surface-muted/50 border-b border-border-subtle text-foreground/70 uppercase font-semibold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-3 w-12 text-center">No</th>
                    <th className="py-3 px-4">No. Transaksi & Tanggal</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Uraian / Sumber Dana</th>
                    <th className="py-3 px-4">Pencatat / Verifikator</th>
                    <th className="py-3 px-4 text-center">Bukti</th>
                    <th className="py-3 px-4 text-right">Nominal Masuk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {paginatedTransactions.map((tx, index) => {
                    const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
                    return (
                      <tr key={tx.id} className="hover:bg-surface-muted/30 transition-colors">
                        {/* No Urut */}
                        <td className="py-3.5 px-3 text-center text-zinc-400 font-mono text-[11px]">
                          {rowNumber}
                        </td>

                        {/* No. Transaksi & Tanggal */}
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-semibold text-xs text-cetiya-blue-dark block">
                            {tx.transaction_number}
                          </span>
                          <span className="text-[11px] text-zinc-500 block mt-0.5">
                            {formatDateIndo(tx.transaction_date)}
                          </span>
                        </td>

                        {/* Kategori */}
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {tx.category?.name || 'Pemasukan Kas'}
                          </span>
                        </td>

                        {/* Uraian / Sumber */}
                        <td className="py-3.5 px-4 max-w-xs">
                          <span className="font-medium text-foreground block truncate">
                            {tx.description}
                          </span>
                          {tx.donation_id && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-cetiya-blue mt-0.5 font-medium">
                              <HeartHandshake className="w-3 h-3" />
                              Donasi Ref: {tx.donation?.reference_number || 'Tervalidasi'}
                            </span>
                          )}
                        </td>

                        {/* Pencatat */}
                        <td className="py-3.5 px-4">
                          <span className="text-zinc-600 block">
                            {tx.creator?.full_name || 'Bendahara'}
                          </span>
                          <span className="text-[10px] text-zinc-400 block">
                            {tx.creator?.role || 'BENDAHARA'}
                          </span>
                        </td>

                        {/* Bukti */}
                        <td className="py-3.5 px-4 text-center">
                          {tx.proof_display_url ? (
                            <a
                              href={tx.proof_display_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-cetiya-blue hover:underline text-[11px] font-semibold"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Lihat</span>
                            </a>
                          ) : (
                            <span className="text-zinc-400 text-[11px]">-</span>
                          )}
                        </td>

                        {/* Nominal */}
                        <td className="py-3.5 px-4 text-right">
                          <span className="font-serif font-bold text-sm text-emerald-700">
                            + {formatCurrency(tx.amount)}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Responsive Pagination Bar */}
            <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
              <div className="text-xs text-foreground/70 text-center sm:text-left">
                {filteredTransactions.length === 0 ? (
                  <span>0 transaksi</span>
                ) : (
                  <span>
                    Menampilkan{' '}
                    <strong className="text-foreground font-semibold">
                      {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredTransactions.length)}
                    </strong>{' '}
                    dari{' '}
                    <strong className="text-foreground font-semibold">{filteredTransactions.length}</strong>{' '}
                    transaksi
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
      {/* Modal: Catat Pemasukan Manual (Kotak Amal, Sukarela) */}
      {/* ============================================================================== */}
      {isIncomeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-surface border border-border-subtle shadow-2xl p-6 font-sans">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-cetiya-blue-dark">
                    Catat Pemasukan Kas Manual
                  </h3>
                  <span className="text-xs text-zinc-500">
                    Penerimaan kotak amal, dana sukarela tunai, dll.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsIncomeModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveIncomeSubmit} className="space-y-4">
              {/* Nominal */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Nominal Pemasukan (Rp) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="number"
                  name="amount"
                  min="1"
                  step="1"
                  required
                  placeholder="Contoh: 250000"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              {/* Kategori */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Kategori Pemasukan <span className="text-rose-600">*</span>
                </label>
                <select
                  name="category_id"
                  required
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="">Pilih Kategori...</option>
                  {incomeCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tanggal */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Tanggal Transaksi <span className="text-rose-600">*</span>
                </label>
                <input
                  type="date"
                  name="transaction_date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  required
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              {/* Deskripsi */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Uraian / Deskripsi <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  name="description"
                  required
                  placeholder="Contoh: Kotak amal kebaktian Minggu ke-3 Oktober 2026"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              {/* Bukti Lampiran */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Foto Bukti / Berita Acara Hitung <span className="text-zinc-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="file"
                  name="proof_file"
                  accept="image/*,.pdf"
                  className="w-full text-xs text-zinc-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-surface-muted file:text-foreground hover:file:bg-surface-muted/80"
                />
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-border-subtle flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsIncomeModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-semibold text-zinc-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <span>{isPending ? 'Menyimpan...' : 'Simpan Pemasukan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================================== */}
      {/* Modal: Tambah Kategori Pemasukan */}
      {/* ============================================================================== */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-surface border border-border-subtle shadow-2xl p-6 font-sans">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-cetiya-blue" />
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark">
                  Tambah Kategori Pemasukan
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategorySubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Nama Kategori <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Contoh: Dana Kotak Amal Dhammasala"
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-cetiya-blue/20 focus:border-cetiya-blue"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-foreground">
                  Keterangan Kategori <span className="text-zinc-400 font-normal">(Opsional)</span>
                </label>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Keterangan peruntukan kategori..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-cetiya-blue/20 focus:border-cetiya-blue resize-none"
                />
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-semibold text-zinc-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <span>{isPending ? 'Menyimpan...' : 'Simpan Kategori'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
