import Link from 'next/link'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { createClient } from '@/lib/supabase/server'
import {
  Heart,
  Clock,
  CheckCircle2,
  Calendar,
  Newspaper,
  Images,
  TrendingUp,
  Receipt,
  Users,
  ShieldAlert,
  ArrowRight,
  PlusCircle,
} from 'lucide-react'

export default async function DashboardPage() {
  const authData = await getCurrentUserWithProfile()
  if (!authData) return null

  const { profile } = authData
  const role = profile.role

  const supabase = await createClient()

  // Fetch role-specific statistics
  let userDonationsCount = 0
  let userPendingCount = 0
  let userVerifiedCount = 0
  let pendingVerificationsCount = 0
  let totalEventsCount = 0
  let totalPostsCount = 0

  if (role === 'USER') {
    const { count: total } = await supabase
      .from('donations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)

    const { count: pending } = await supabase
      .from('donations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .eq('status', 'PENDING_VERIFICATION')

    const { count: verified } = await supabase
      .from('donations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .eq('status', 'VERIFIED')

    userDonationsCount = total || 0
    userPendingCount = pending || 0
    userVerifiedCount = verified || 0
  }

  if (role === 'BENDAHARA' || role === 'ADMIN') {
    const { count: pending } = await supabase
      .from('donations')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'PENDING_VERIFICATION')

    pendingVerificationsCount = pending || 0
  }

  if (role === 'MUDA_MUDI' || role === 'ADMIN') {
    const { count: events } = await supabase
      .from('events')
      .select('*', { count: 'exact', head: true })

    const { count: posts } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })

    totalEventsCount = events || 0
    totalPostsCount = posts || 0
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl border border-zinc-200/80 dark:border-zinc-800 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-6 sm:p-8 backdrop-blur-sm">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/20 uppercase tracking-wider">
            Role Akses: {role}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Selamat Datang, {profile.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            {role === 'USER' &&
              'Kelola riwayat dana kebajikan Anda dan pantau status verifikasi transaksi secara transparan.'}
            {role === 'MUDA_MUDI' &&
              'Kelola publikasi kegiatan kebaktian, artikel berita Dhamma, dan dokumentasi galeri Cetiya.'}
            {role === 'BENDAHARA' &&
              'Verifikasi bukti transfer donasi umat dan kelola pembukuan kas pemasukan serta pengeluaran.'}
            {role === 'ADMIN' &&
              'Pusat kendali administratif sistem, pengaturan pengguna, hak akses, dan audit integritas.'}
          </p>
        </div>
      </div>

      {/* Role-Specific Metric Cards */}

      {/* 1. USER METRICS */}
      {role === 'USER' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Total Donasi Saya</span>
                <span className="text-2xl font-bold text-foreground">{userDonationsCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600">
                <Heart className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Menunggu Verifikasi</span>
                <span className="text-2xl font-bold text-amber-600">{userPendingCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Donasi Terverifikasi</span>
                <span className="text-2xl font-bold text-emerald-600">{userVerifiedCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Quick Action */}
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-background flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Ingin Menyalurkan Dana Kebajikan?</h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Pilih program donasi aktif dan unggah bukti transfer rekening resmi Cetiya.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/donasi"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-foreground text-xs font-semibold transition-all shrink-0"
              >
                <span>Lihat Riwayat Donasi</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/donasi"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition-all shrink-0"
              >
                <Heart className="w-4 h-4" />
                <span>Salurkan Donasi</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 2. MUDA_MUDI METRICS */}
      {(role === 'MUDA_MUDI' || role === 'ADMIN') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Manajemen Konten & Media</h2>
            <Link
              href="/dashboard/konten/kegiatan"
              className="text-xs font-medium text-amber-600 hover:underline flex items-center gap-1"
            >
              <span>Kelola Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Kegiatan / Agenda</span>
                <span className="text-2xl font-bold text-foreground">{totalEventsCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Berita & Pengumuman</span>
                <span className="text-2xl font-bold text-foreground">{totalPostsCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600">
                <Newspaper className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Galeri Dokumentasi</span>
                <span className="text-xs font-semibold text-zinc-400">Tersedia</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600">
                <Images className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. BENDAHARA METRICS */}
      {(role === 'BENDAHARA' || role === 'ADMIN') && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Ringkasan Keuangan & Verifikasi</h2>
            <Link
              href="/dashboard/keuangan"
              className="text-xs font-medium text-amber-600 hover:underline flex items-center gap-1"
            >
              <span>Buka Pusat Keuangan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <Link
              href="/dashboard/keuangan/verifikasi"
              className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 flex items-center justify-between transition-all group"
            >
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Menunggu Verifikasi</span>
                <span className="text-2xl font-bold text-amber-600 group-hover:scale-105 transition-transform inline-block">
                  {pendingVerificationsCount}
                </span>
                <span className="text-[11px] text-zinc-400 block mt-0.5">Pengajuan Donasi Umat</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 group-hover:scale-110 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
            </Link>

            <Link
              href="/dashboard/keuangan/pemasukan"
              className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 flex items-center justify-between transition-all group"
            >
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Buku Kas Cetiya</span>
                <span className="text-sm font-bold text-foreground group-hover:text-emerald-600 transition-colors block">
                  Pemasukan & Pengeluaran
                </span>
                <span className="text-[11px] text-zinc-400 block mt-0.5">Kelola Kas Operasional</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 group-hover:scale-110 transition-transform">
                <Receipt className="w-5 h-5" />
              </div>
            </Link>

            <Link
              href="/dashboard/keuangan/laporan"
              className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-purple-500/50 flex items-center justify-between transition-all group"
            >
              <div>
                <span className="text-xs text-zinc-500 block mb-1">Laporan Kas Periodik</span>
                <span className="text-sm font-bold text-foreground group-hover:text-purple-600 transition-colors block">
                  Buku Kas Umum
                </span>
                <span className="text-[11px] text-zinc-400 block mt-0.5">Rekapitulasi Bulanan / Tahunan</span>
              </div>
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-600 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-5 h-5" />
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* 4. ADMIN METRICS */}
      {role === 'ADMIN' && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Kendali Administratif</h2>
            <Link
              href="/dashboard/admin/pengguna"
              className="text-xs font-medium text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
            >
              <span>Kelola Pengguna & Role</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-5 rounded-2xl border border-purple-500/20 bg-purple-500/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground">Hak Akses Tingkat Administrator</h4>
                <p className="text-xs text-zinc-500">
                  Perubahan role pengguna dan pengaturan rekening resmi dicatat secara otomatis dalam Audit Log.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/admin/audit-log"
              className="px-3.5 py-2 text-xs font-medium rounded-xl bg-background border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-foreground transition-colors shrink-0"
            >
              Lihat Audit Log
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
