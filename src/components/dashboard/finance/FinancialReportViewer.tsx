'use client'

import { useState, useMemo } from 'react'
import type {
  FinancialReportSummary,
  FinancialCategoryRow,
  EnrichedFinancialTransactionRow,
} from '@/lib/finance/actions'
import { formatCurrency, formatDateIndo } from '@/lib/finance/utils'
import type { FinancialType } from '@/types/database'
import {
  FileSpreadsheet,
  TrendingUp,
  TrendingDown,
  Wallet,
  Calendar,
  Filter,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Building,
} from 'lucide-react'

interface FinancialReportViewerProps {
  initialReport: FinancialReportSummary
  categories: FinancialCategoryRow[]
}

const ITEMS_PER_PAGE = 25

export function FinancialReportViewer({
  initialReport,
  categories,
}: FinancialReportViewerProps) {
  // Filter States
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [typeFilter, setTypeFilter] = useState<'ALL' | FinancialType>('ALL')
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Filter transactions dynamically
  const filteredTransactions = useMemo(() => {
    return initialReport.transactions.filter((tx) => {
      // Date filter
      if (startDate && tx.transaction_date < startDate) return false
      if (endDate && tx.transaction_date > endDate) return false

      // Type filter
      if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false

      // Category filter
      if (categoryFilter !== 'ALL' && tx.category_id !== categoryFilter) return false

      return true
    })
  }, [initialReport.transactions, startDate, endDate, typeFilter, categoryFilter])

  // Compute filtered summary stats
  const { totalIncome, totalExpense, netBalance, runningBalanceTransactions } = useMemo(() => {
    let income = 0
    let expense = 0
    let running = 0

    // Sort ascending by date for accurate running balance calculation
    const sorted = [...filteredTransactions].sort((a, b) => {
      if (a.transaction_date === b.transaction_date) {
        return a.created_at.localeCompare(b.created_at)
      }
      return a.transaction_date.localeCompare(b.transaction_date)
    })

    const withBalance = sorted.map((tx) => {
      const amt = tx.amount
      if (tx.type === 'PEMASUKAN') {
        income += amt
        running += amt
      } else if (tx.type === 'PENGELUARAN') {
        expense += amt
        running -= amt
      }
      return {
        ...tx,
        runningBalance: running,
      }
    })

    // For display, reverse so latest is on top
    return {
      totalIncome: income,
      totalExpense: expense,
      netBalance: income - expense,
      runningBalanceTransactions: [...withBalance].reverse(),
    }
  }, [filteredTransactions])

  // Category breakdown for filtered transactions
  const categorySummary = useMemo(() => {
    const map = new Map<string, { name: string; type: FinancialType; total: number; count: number }>()
    filteredTransactions.forEach((tx) => {
      const catId = tx.category_id || 'uncategorized'
      const catName = tx.category?.name || 'Tanpa Kategori'
      const existing = map.get(catId) || { name: catName, type: tx.type, total: 0, count: 0 }
      existing.total += tx.amount
      existing.count += 1
      map.set(catId, existing)
    })
    return Array.from(map.values())
  }, [filteredTransactions])

  // Pagination
  const totalPages = Math.max(1, Math.ceil(runningBalanceTransactions.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedTransactions = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return runningBalanceTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [runningBalanceTransactions, safeCurrentPage])

  // Handle Export to CSV
  const handleExportCSV = () => {
    const headers = ['No. Transaksi', 'Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Nominal (Rp)', 'Saldo Berjalan (Rp)']
    const rows = runningBalanceTransactions.map((tx) => [
      `"${tx.transaction_number}"`,
      `"${tx.transaction_date}"`,
      `"${tx.type}"`,
      `"${tx.category?.name || '-'}"`,
      `"${tx.description.replace(/"/g, '""')}"`,
      tx.type === 'PEMASUKAN' ? tx.amount : -tx.amount,
      tx.runningBalance,
    ])

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `Laporan_Keuangan_Cetiya_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Handle Print
  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header (Hidden on print or styled clean) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6 print:pb-2">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-cetiya-blue text-xs font-semibold tracking-wide uppercase border border-blue-200 print:hidden">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Laporan Keuangan & Buku Kas
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Laporan Keuangan & Buku Kas Umum Cetiya
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Rekapitulasi arus kas masuk dan keluar secara transparan, akuntabel, dan berintegritas.
          </p>
        </div>

        {/* Action Buttons: Export & Print */}
        <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0 print:hidden">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-semibold text-zinc-700 shadow-2xs transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-zinc-500" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Filter Box (Hidden on Print) */}
      <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3 print:hidden">
        <div className="flex items-center gap-2 text-xs font-bold text-foreground">
          <Filter className="w-4 h-4 text-cetiya-blue" />
          <span>Filter Periode & Kategori Laporan</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Tanggal Mulai */}
          <div className="space-y-1">
            <label className="text-zinc-500 font-medium">Dari Tanggal:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full px-3 py-2 rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-cetiya-blue/20 focus:border-cetiya-blue"
            />
          </div>

          {/* Tanggal Selesai */}
          <div className="space-y-1">
            <label className="text-zinc-500 font-medium">Sampai Tanggal:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full px-3 py-2 rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-cetiya-blue/20 focus:border-cetiya-blue"
            />
          </div>

          {/* Jenis Transaksi */}
          <div className="space-y-1">
            <label className="text-zinc-500 font-medium">Jenis Transaksi:</label>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as any)
                setCurrentPage(1)
              }}
              className="w-full px-3 py-2 rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-cetiya-blue/20 focus:border-cetiya-blue"
            >
              <option value="ALL">Semua Jenis (Masuk & Keluar)</option>
              <option value="PEMASUKAN">Hanya Pemasukan</option>
              <option value="PENGELUARAN">Hanya Pengeluaran</option>
            </select>
          </div>

          {/* Kategori */}
          <div className="space-y-1">
            <label className="text-zinc-500 font-medium">Kategori Transaksi:</label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full px-3 py-2 rounded-xl bg-surface border border-border-subtle focus:outline-none focus:ring-2 focus:ring-cetiya-blue/20 focus:border-cetiya-blue"
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.type === 'PEMASUKAN' ? 'IN' : 'OUT'}] {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(startDate || endDate || typeFilter !== 'ALL' || categoryFilter !== 'ALL') && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setStartDate('')
                setEndDate('')
                setTypeFilter('ALL')
                setCategoryFilter('ALL')
                setCurrentPage(1)
              }}
              className="text-xs text-rose-600 hover:underline font-semibold cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* KPI Cards: Pemasukan, Pengeluaran, Saldo Bersih */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Pemasukan */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-semibold uppercase">Total Pemasukan Periode</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-800">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <span className="font-serif text-2xl font-bold text-emerald-700 block">
            {formatCurrency(totalIncome)}
          </span>
          <span className="text-[11px] text-zinc-400 block">Dana punna & kotak amal</span>
        </div>

        {/* Pengeluaran */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-semibold uppercase">Total Pengeluaran Periode</span>
            <div className="p-1.5 rounded-lg bg-rose-50 text-rose-700">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <span className="font-serif text-2xl font-bold text-rose-700 block">
            {formatCurrency(totalExpense)}
          </span>
          <span className="text-[11px] text-zinc-400 block">Operasional & perawatan</span>
        </div>

        {/* Saldo Bersih */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-semibold uppercase">Surplus / Saldo Bersih</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-cetiya-blue">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <span
            className={`font-serif text-2xl font-bold block ${
              netBalance >= 0 ? 'text-cetiya-blue-dark' : 'text-rose-600'
            }`}
          >
            {formatCurrency(netBalance)}
          </span>
          <span className="text-[11px] text-zinc-400 block">Pemasukan dikurangi pengeluaran</span>
        </div>
      </div>

      {/* Category Breakdown (Grid) */}
      {categorySummary.length > 0 && (
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <h3 className="font-serif font-bold text-sm text-cetiya-blue-dark">
            Rekapitulasi per Pos Kategori
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categorySummary.map((cat, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-surface-muted/30 border border-border-subtle flex items-center justify-between text-xs"
              >
                <div>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded mr-1.5 ${
                      cat.type === 'PEMASUKAN'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {cat.type === 'PEMASUKAN' ? 'IN' : 'OUT'}
                  </span>
                  <span className="font-semibold text-foreground">{cat.name}</span>
                  <span className="text-[11px] text-zinc-400 block mt-0.5">
                    {cat.count} transaksi
                  </span>
                </div>
                <span
                  className={`font-bold ${
                    cat.type === 'PEMASUKAN' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {formatCurrency(cat.total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* General Ledger Table: Buku Kas Umum */}
      <div className="rounded-2xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
        <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-surface-muted/30">
          <h3 className="font-serif font-bold text-sm text-cetiya-blue-dark">
            Buku Kas Umum (General Ledger)
          </h3>
          <span className="text-xs text-zinc-500 font-sans">
            Total {runningBalanceTransactions.length} Baris Transaksi
          </span>
        </div>

        {paginatedTransactions.length === 0 ? (
          <div className="p-12 text-center text-xs text-zinc-400">
            Tidak ada transaksi dalam rentang filter yang dipilih.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-surface-muted/50 border-b border-border-subtle text-foreground/70 uppercase font-semibold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-3 w-12 text-center">No</th>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">No. Transaksi</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Uraian Transaksi</th>
                    <th className="py-3 px-4 text-right">Debit (Masuk)</th>
                    <th className="py-3 px-4 text-right">Kredit (Keluar)</th>
                    <th className="py-3 px-4 text-right">Saldo Kas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {paginatedTransactions.map((tx, index) => {
                    const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
                    return (
                      <tr key={tx.id} className="hover:bg-surface-muted/30 transition-colors">
                        <td className="py-3 px-3 text-center text-zinc-400 font-mono text-[11px]">
                          {rowNumber}
                        </td>
                        <td className="py-3 px-4 text-zinc-600 whitespace-nowrap">
                          {formatDateIndo(tx.transaction_date)}
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-xs text-cetiya-blue-dark whitespace-nowrap">
                          {tx.transaction_number}
                        </td>
                        <td className="py-3 px-4 text-foreground/90 whitespace-nowrap">
                          {tx.category?.name || '-'}
                        </td>
                        <td className="py-3 px-4 text-foreground max-w-xs">
                          {tx.description}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-emerald-700 whitespace-nowrap">
                          {tx.type === 'PEMASUKAN' ? formatCurrency(tx.amount) : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-rose-700 whitespace-nowrap">
                          {tx.type === 'PENGELUARAN' ? formatCurrency(tx.amount) : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-cetiya-blue-dark whitespace-nowrap">
                          {formatCurrency(tx.runningBalance)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Responsive Pagination Bar */}
            <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75 print:hidden">
              <div className="text-xs text-foreground/70 text-center sm:text-left">
                {runningBalanceTransactions.length === 0 ? (
                  <span>0 baris</span>
                ) : (
                  <span>
                    Menampilkan{' '}
                    <strong className="text-foreground font-semibold">
                      {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, runningBalanceTransactions.length)}
                    </strong>{' '}
                    dari{' '}
                    <strong className="text-foreground font-semibold">{runningBalanceTransactions.length}</strong>{' '}
                    baris pembukuan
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

      {/* PRD Compliance Footer Sign-off Note */}
      <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1 text-xs text-zinc-500">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <ShieldCheck className="w-4 h-4 text-aryavamsa-gold-dark" />
          <span>Pengesahan Pembukuan Keuangan Cetiya Aryavamsa</span>
        </div>
        <p className="leading-relaxed">
          Dokumen buku kas ini dihasilkan secara otomatis oleh sistem manajemen keuangan Cetiya Aryavamsa. Seluruh penerimaan donasi dan pencatatan pengeluaran divalidasi oleh pengurus bendahara dan diawasi oleh dewan admin cetiya.
        </p>
      </div>
    </div>
  )
}
