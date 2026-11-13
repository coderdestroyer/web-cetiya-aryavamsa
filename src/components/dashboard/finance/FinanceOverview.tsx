'use client'

import Link from 'next/link'
import type { FinanceOverviewStats } from '@/lib/finance/actions'
import { formatCurrency, formatDateIndo } from '@/lib/finance/utils'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  CheckCircle2,
  Receipt,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Sparkles,
} from 'lucide-react'

interface FinanceOverviewProps {
  stats: FinanceOverviewStats
  userRole: string
  userName: string
}

export function FinanceOverview({ stats, userRole, userName }: FinanceOverviewProps) {
  return (
    <div className="space-y-8 font-sans">
      {/* Welcome & Role Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cetiya-blue-dark via-cetiya-blue to-cetiya-blue-light p-6 sm:p-8 text-white shadow-md">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-aryavamsa-gold-light text-xs font-semibold tracking-wide uppercase border border-white/15 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            Portal Bendahara & Administrasi Keuangan
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
            Pembukuan Kas & Verifikasi Dana Kebajikan
          </h1>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
            Selamat datang, <strong>{userName}</strong> ({userRole}). Kelola penerimaan dana punna kebajikan umat, verifikasi bukti transfer, pembukuan pengeluaran operasional Cetiya, serta laporan keuangan transparan.
          </p>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-64 h-64 rounded-full bg-aryavamsa-gold/15 blur-2xl pointer-events-none" />
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Saldo Kas Sistem */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-blue-50 text-cetiya-blue">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-cetiya-blue border border-blue-200">
              Saldo Sistem
            </span>
          </div>
          <div>
            <span className={`font-serif text-2xl sm:text-3xl font-bold ${stats.currentBalance >= 0 ? 'text-cetiya-blue-dark' : 'text-rose-600'}`}>
              {formatCurrency(stats.currentBalance)}
            </span>
            <span className="text-xs text-zinc-500 block mt-0.5">Saldo Bersih Kas Cetiya</span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-[11px] text-zinc-500 flex items-center justify-between">
            <span>Pemasukan - Pengeluaran</span>
            <span>Real-time</span>
          </div>
        </div>

        {/* Total Pemasukan */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Masuk
            </span>
          </div>
          <div>
            <span className="font-serif text-2xl sm:text-3xl font-bold text-emerald-700">
              {formatCurrency(stats.totalIncome)}
            </span>
            <span className="text-xs text-zinc-500 block mt-0.5">Total Pemasukan Kas</span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-[11px] text-zinc-500 flex items-center justify-between">
            <span>Donasi & Manual</span>
            <span>{stats.verifiedCount} Donasi Valid</span>
          </div>
        </div>

        {/* Total Pengeluaran */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700">
              <TrendingDown className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              Keluar
            </span>
          </div>
          <div>
            <span className="font-serif text-2xl sm:text-3xl font-bold text-rose-700">
              {formatCurrency(stats.totalExpense)}
            </span>
            <span className="text-xs text-zinc-500 block mt-0.5">Total Pengeluaran Kas</span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-[11px] text-zinc-500 flex items-center justify-between">
            <span>Operasional & Acara</span>
            <span>Tercatat</span>
          </div>
        </div>

        {/* Antrean Menunggu Verifikasi */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-800">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Antrean
            </span>
          </div>
          <div>
            <span className="font-serif text-2xl sm:text-3xl font-bold text-amber-600">
              {stats.pendingCount}
            </span>
            <span className="text-xs text-zinc-500 block mt-0.5">Donasi Perlu Diperiksa</span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-[11px] text-zinc-500 flex items-center justify-between">
            <span>Bulan Ini: {formatCurrency(stats.monthlyDonationSum)}</span>
            <Link
              href="/dashboard/keuangan/verifikasi"
              className="font-semibold text-cetiya-blue hover:underline"
            >
              Proses &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Module Navigation Hub Cards */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold text-cetiya-blue-dark">
          Modul Keuangan & Pembukuan
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Verifikasi Donasi */}
          <Link
            href="/dashboard/keuangan/verifikasi"
            className="p-5 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer space-y-4"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700 group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark group-hover:text-cetiya-blue transition-colors">
                  Verifikasi Donasi
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Periksa bukti transfer rekening umat, cocokkan mutasi bank, setujui atau tolak dengan alasan.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-cetiya-blue group-hover:translate-x-1 transition-transform pt-2 border-t border-border-subtle">
              <span>{stats.pendingCount} Menunggu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Card 2: Pencatatan Pemasukan */}
          <Link
            href="/dashboard/keuangan/pemasukan"
            className="p-5 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer space-y-4"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-800 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark group-hover:text-cetiya-blue transition-colors">
                  Pencatatan Pemasukan
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Riwayat penerimaan donasi terverifikasi, pencatatan manual kotak amal dan dana sukarela Cetiya.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-cetiya-blue group-hover:translate-x-1 transition-transform pt-2 border-t border-border-subtle">
              <span>Buka Pemasukan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Card 3: Pencatatan Pengeluaran */}
          <Link
            href="/dashboard/keuangan/pengeluaran"
            className="p-5 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer space-y-4"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-700 group-hover:scale-110 transition-transform">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark group-hover:text-cetiya-blue transition-colors">
                  Pencatatan Pengeluaran
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Catat biaya operasional Dhammasala, perlengkapan puja bakti, perawatan fasilitas, dan nota kuitansi.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-cetiya-blue group-hover:translate-x-1 transition-transform pt-2 border-t border-border-subtle">
              <span>Buka Pengeluaran</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Card 4: Laporan Keuangan */}
          <Link
            href="/dashboard/keuangan/laporan"
            className="p-5 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer space-y-4"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-cetiya-blue group-hover:scale-110 transition-transform">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark group-hover:text-cetiya-blue transition-colors">
                  Laporan Keuangan
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Buku Kas Umum, filter periode bulanan/tahunan, rekapitulasi kategori, dan cetak ekspor laporan.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-cetiya-blue group-hover:translate-x-1 transition-transform pt-2 border-t border-border-subtle">
              <span>Buka Laporan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>
      </div>

      {/* Two Column Layout: Recent Pending Queue & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Antrean Menunggu Verifikasi */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <h3 className="font-serif font-bold text-sm sm:text-base text-cetiya-blue-dark">
                Antrean Donasi Menunggu Verifikasi
              </h3>
            </div>
            <Link
              href="/dashboard/keuangan/verifikasi"
              className="text-xs font-semibold text-cetiya-blue hover:underline"
            >
              Lihat Semua ({stats.pendingCount})
            </Link>
          </div>

          {stats.recentPendingDonations.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400 border border-dashed border-border-subtle rounded-xl">
              Tidak ada antrean donasi yang menunggu saat ini. Seluruh pengajuan telah diproses.
            </div>
          ) : (
            <div className="space-y-2.5">
              {stats.recentPendingDonations.map((d) => (
                <div
                  key={d.id}
                  className="p-3.5 rounded-xl bg-surface-muted/30 border border-border-subtle flex items-center justify-between gap-3 hover:bg-surface-muted/60 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-foreground truncate">
                        {d.donor_name}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-aryavamsa-gold-pale text-buddha-bronze border border-aryavamsa-gold/30 font-mono text-[11px] font-bold tracking-wide shadow-2xs">
                        {d.reference_number}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {d.campaign?.title || 'Dana Kebajikan Umum'} &bull; {formatDateIndo(d.submitted_at)}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-bold text-xs text-cetiya-blue-dark block">
                      {formatCurrency(d.amount)}
                    </span>
                    <Link
                      href={`/dashboard/keuangan/verifikasi?search=${encodeURIComponent(d.reference_number)}`}
                      className="text-[11px] font-semibold text-amber-700 hover:underline"
                    >
                      Periksa Bukti &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Transaksi Kas Terbaru */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-cetiya-blue" />
              <h3 className="font-serif font-bold text-sm sm:text-base text-cetiya-blue-dark">
                Transaksi Kas Terbaru
              </h3>
            </div>
            <Link
              href="/dashboard/keuangan/laporan"
              className="text-xs font-semibold text-cetiya-blue hover:underline"
            >
              Lihat Buku Kas &rarr;
            </Link>
          </div>

          {stats.recentTransactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400 border border-dashed border-border-subtle rounded-xl">
              Belum ada transaksi kas yang dicatat dalam sistem.
            </div>
          ) : (
            <div className="space-y-2.5">
              {stats.recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-xl bg-surface-muted/30 border border-border-subtle flex items-center justify-between gap-3 hover:bg-surface-muted/60 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          tx.type === 'PEMASUKAN'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {tx.type === 'PEMASUKAN' ? 'MASUK' : 'KELUAR'}
                      </span>
                      <span className="text-xs font-semibold text-foreground truncate">
                        {tx.description}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {tx.category?.name || 'Umum'} &bull; {formatDateIndo(tx.transaction_date)}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`font-bold text-xs ${
                        tx.type === 'PEMASUKAN' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {tx.type === 'PEMASUKAN' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-surface border border-border-subtle text-[10px] font-mono font-medium text-foreground/75 mt-0.5">
                      {tx.transaction_number}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* PRD Governance & Integrity Policy Notice */}
      <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-buddha-bronze">
          <ShieldCheck className="w-4 h-4 text-aryavamsa-gold-dark" />
          <span>Integritas Keuangan & Kebijakan Audit Sesuai PRD</span>
        </div>
        <p className="text-xs text-foreground/75 leading-relaxed">
          Sesuai aturan keamanan PRD Cetiya Aryavamsa, setiap tindakan verifikasi, penolakan donasi, pencatatan pemasukan, dan pengeluaran kas secara otomatis mencatatkan identitas Bendahara/Admin dan timestamp ke dalam <code>audit_logs</code>. Transaksi yang sudah terverifikasi dilindungi dari penghapusan langsung demi menjaga keaslian buku kas.
        </p>
      </div>
    </div>
  )
}
