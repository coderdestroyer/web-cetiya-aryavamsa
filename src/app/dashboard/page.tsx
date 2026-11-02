import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { createClient } from '@/lib/supabase/server'
import { getFinanceOverviewStats } from '@/lib/finance/actions'
import { getContentOverviewStats } from '@/lib/content/actions'
import { getAdminAuditLogsList } from '@/lib/admin/actions'
import { formatCurrency, formatDateIndo, formatDateTimeIndo } from '@/lib/finance/utils'
import type { UserRole, DonationStatus } from '@/types/database'
import {
  Heart,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Newspaper,
  Image as ImageIcon,
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  FileSpreadsheet,
  Users,
  Shield,
  ShieldAlert,
  ArrowRight,
  PlusCircle,
  History,
  AlertCircle,
  Sparkles,
  ExternalLink,
  CreditCard,
  Layers,
  Settings,
  Eye,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    redirect('/login')
  }

  const { profile, user } = authData
  const role: UserRole = profile.role
  const supabase = await createClient()

  // --------------------------------------------------------------------------
  // ROLE-SPECIFIC DATA FETCHING
  // --------------------------------------------------------------------------

  // 1. USER: Riwayat donasi & metrik milik pengguna sendiri
  let userDonationsStats = {
    totalCount: 0,
    pendingCount: 0,
    verifiedCount: 0,
    totalVerifiedAmount: 0,
  }
  let userRecentDonations: any[] = []

  if (role === 'USER') {
    const { data: userDonations } = await (supabase as any)
      .from('donations')
      .select(`
        id,
        reference_number,
        amount,
        status,
        submitted_at,
        campaign:donation_campaigns(id, title, slug)
      `)
      .eq('user_id', profile.id)
      .order('submitted_at', { ascending: false })

    const list = userDonations || []
    userRecentDonations = list.slice(0, 4)

    list.forEach((d: any) => {
      userDonationsStats.totalCount++
      if (d.status === 'PENDING_VERIFICATION') {
        userDonationsStats.pendingCount++
      } else if (d.status === 'VERIFIED') {
        userDonationsStats.verifiedCount++
        userDonationsStats.totalVerifiedAmount += Number(d.amount) || 0
      }
    })
  }

  // 2. MUDA_MUDI: Ringkasan konten, draft vs published, kegiatan & berita
  let contentStats: any = null
  let recentEvents: any[] = []
  let recentPosts: any[] = []

  if (role === 'MUDA_MUDI' || role === 'ADMIN') {
    try {
      contentStats = await getContentOverviewStats()

      const [{ data: events }, { data: posts }] = await Promise.all([
        supabase
          .from('events')
          .select('id, title, slug, status, start_date, location')
          .order('start_date', { ascending: false })
          .limit(3),
        supabase
          .from('posts')
          .select('id, title, slug, status, category, published_at, created_at')
          .order('created_at', { ascending: false })
          .limit(3),
      ])

      recentEvents = events || []
      recentPosts = posts || []
    } catch (err) {
      console.error('Error fetching content overview:', err)
    }
  }

  // 3. BENDAHARA: Ringkasan keuangan, kas, & antrean verifikasi
  let financeStats: any = null

  if (role === 'BENDAHARA' || role === 'ADMIN') {
    try {
      financeStats = await getFinanceOverviewStats()
    } catch (err) {
      console.error('Error fetching finance overview:', err)
    }
  }

  // 4. ADMIN: Ringkasan sistem, pengguna & audit log
  let adminUsersCount = {
    total: 0,
    admin: 0,
    bendahara: 0,
    mudaMudi: 0,
    user: 0,
  }
  let adminCampaignsCount = 0
  let recentAuditLogs: any[] = []

  if (role === 'ADMIN') {
    try {
      const [{ data: allProfiles }, { count: campaignsCount }, logs] = await Promise.all([
        supabase.from('profiles').select('id, role'),
        supabase.from('donation_campaigns').select('*', { count: 'exact', head: true }),
        getAdminAuditLogsList(5),
      ])

      if (allProfiles) {
        adminUsersCount.total = allProfiles.length
        allProfiles.forEach((p: any) => {
          if (p.role === 'ADMIN') adminUsersCount.admin++
          else if (p.role === 'BENDAHARA') adminUsersCount.bendahara++
          else if (p.role === 'MUDA_MUDI') adminUsersCount.mudaMudi++
          else adminUsersCount.user++
        })
      }

      adminCampaignsCount = campaignsCount || 0
      recentAuditLogs = logs || []
    } catch (err) {
      console.error('Error fetching admin system overview:', err)
    }
  }

  // Helper badge status donasi
  const getDonationBadge = (status: DonationStatus) => {
    switch (status) {
      case 'PENDING_VERIFICATION':
        return {
          label: 'Menunggu Verifikasi',
          style: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: Clock,
        }
      case 'VERIFIED':
        return {
          label: 'Sah Terverifikasi',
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
    <div className="space-y-8 font-sans">
      {/* 1. WELCOME & ROLE BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-aryavamsa-gold-pale/80 via-surface-muted/50 to-surface border border-aryavamsa-gold/30 p-6 sm:p-8 shadow-xs">
        <div className="relative z-10 max-w-3xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-surface border border-aryavamsa-gold/40 text-buddha-bronze shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
              Role Akses: <strong className="font-bold text-cetiya-blue-dark">{role}</strong>
            </span>
            <span className="text-xs text-foreground/60 hidden sm:inline">&bull;</span>
            <span className="text-xs text-foreground/65 font-medium">{profile.full_name} ({user?.email})</span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-cetiya-blue-dark">
            Selamat Datang, {profile.full_name}
          </h1>

          <p className="text-xs sm:text-sm text-foreground/75 leading-relaxed font-sans">
            {role === 'USER' &&
              'Pantau status verifikasi dana punna kebajikan Anda dan salurkan donasi untuk mendukung pemeliharaan dhammasala Cetiya Aryavamsa.'}
            {role === 'MUDA_MUDI' &&
              'Kelola agenda kegiatan kebaktian, publikasi artikel warta Dhamma, dan dokumentasi galeri foto pembinaan umat.'}
            {role === 'BENDAHARA' &&
              'Pusat pembukuan kas Cetiya, verifikasi manual bukti transfer donasi umat, pencatatan pengeluaran, serta laporan keuangan berkala.'}
            {role === 'ADMIN' &&
              'Kendali penuh administrasi website, manajemen hak akses pengguna, pemeliharaan program donasi, metode pembayaran, dan audit sistem.'}
          </p>
        </div>

        {/* Subtle decorative glow */}
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 rounded-full bg-aryavamsa-gold/15 blur-3xl pointer-events-none" />
      </div>

      {/* ---------------------------------------------------------------------- */}
      {/* 2. ROLE = USER VIEW (PRD Section 30.1) */}
      {/* ---------------------------------------------------------------------- */}
      {role === 'USER' && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
                  Total Pengajuan
                </span>
                <div className="p-2 rounded-xl bg-cetiya-blue/10 text-cetiya-blue">
                  <Heart className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark">
                {userDonationsStats.totalCount}
              </div>
              <span className="text-[11px] text-foreground/60 block">Donasi disalurkan</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                  Menunggu
                </span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-amber-600">
                {userDonationsStats.pendingCount}
              </div>
              <span className="text-[11px] text-foreground/60 block">Proses verifikasi</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  Terverifikasi
                </span>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-emerald-600">
                {userDonationsStats.verifiedCount}
              </div>
              <span className="text-[11px] text-foreground/60 block">Tercatat di kas Cetiya</span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-buddha-bronze">
                  Total Dana Sah
                </span>
                <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark border border-aryavamsa-gold/30">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-xl sm:text-2xl font-bold text-aryavamsa-gold-dark truncate">
                {formatCurrency(userDonationsStats.totalVerifiedAmount)}
              </div>
              <span className="text-[11px] text-foreground/60 block">Anumodana atas kebajikan</span>
            </div>
          </div>

          {/* Recent Donations Table */}
          <div className="rounded-3xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
            <div className="p-5 border-b border-border-subtle flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-aryavamsa-gold-dark" />
                <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
                  Riwayat Donasi Terakhir Saya
                </h3>
              </div>
              <Link
                href="/dashboard/donasi"
                className="text-xs font-semibold text-cetiya-blue hover:text-cetiya-blue-dark hover:underline flex items-center gap-1"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {userRecentDonations.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-aryavamsa-gold-pale text-aryavamsa-gold-dark flex items-center justify-center mx-auto">
                  <Heart className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-sm text-foreground">Belum Ada Riwayat Donasi</p>
                  <p className="text-xs text-foreground/65 max-w-sm mx-auto leading-relaxed">
                    Mari menanam kebajikan melalui program dana yang sedang berjalan untuk mendukung Cetiya Aryavamsa.
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    href="/donasi"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Salurkan Donasi Sekarang</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border-subtle">
                {userRecentDonations.map((d: any) => {
                  const b = getDonationBadge(d.status)
                  const StatusIcon = b.icon
                  return (
                    <div
                      key={d.id}
                      className="p-4 sm:px-6 hover:bg-surface-muted/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-cetiya-blue-dark">
                            {d.reference_number}
                          </span>
                          <span className="text-[11px] text-foreground/50">&bull;</span>
                          <span className="text-[11px] text-foreground/60">{formatDateIndo(d.submitted_at)}</span>
                        </div>
                        <p className="font-medium text-foreground truncate max-w-md">
                          {d.campaign?.title || 'Dana Kebajikan Umum'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="text-right">
                          <span className="font-serif text-sm font-bold text-aryavamsa-gold-dark block">
                            {formatCurrency(Number(d.amount))}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${b.style}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          <span>{b.label}</span>
                        </span>
                        <Link
                          href={`/dashboard/donasi/${d.id}`}
                          className="p-1.5 rounded-lg border border-border-subtle hover:bg-surface text-foreground/70 hover:text-cetiya-blue transition-colors"
                          title="Lihat detail donasi"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Quick Menu Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              href="/donasi"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold/50 shadow-2xs hover:shadow-xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark group-hover:scale-105 transition-transform">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Salurkan Donasi Baru</h4>
                  <p className="text-[11px] text-foreground/60">Pilih program & transfer rekening/QRIS</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-foreground/40 group-hover:text-aryavamsa-gold-dark group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              href="/dashboard/donasi"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-cetiya-blue/40 shadow-2xs hover:shadow-xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cetiya-blue/10 text-cetiya-blue group-hover:scale-105 transition-transform">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Riwayat Lengkap Donasi</h4>
                  <p className="text-[11px] text-foreground/60">Daftar & status bukti transfer donasi</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-foreground/40 group-hover:text-cetiya-blue group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              href="/kegiatan"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-border-subtle shadow-2xs hover:shadow-xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-surface-muted text-foreground/75 group-hover:scale-105 transition-transform">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Jadwal Kebaktian</h4>
                  <p className="text-[11px] text-foreground/60">Agenda puja bakti & kegiatan Cetiya</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-foreground/40 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 3. ROLE = MUDA_MUDI VIEW (PRD Section 30.2) */}
      {/* ---------------------------------------------------------------------- */}
      {role === 'MUDA_MUDI' && contentStats && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Link
              href="/dashboard/konten/kegiatan"
              className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle hover:border-cetiya-blue/40 shadow-xs space-y-2 group transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
                  Total Kegiatan
                </span>
                <div className="p-2 rounded-xl bg-blue-50 text-cetiya-blue border border-blue-200 group-hover:scale-105 transition-transform">
                  <CalendarDays className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark">
                {contentStats.events.total}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-foreground/60">
                <span className="text-emerald-700 font-semibold">{contentStats.events.published} Tayang</span>
                <span>&bull;</span>
                <span className="text-amber-700 font-semibold">{contentStats.events.draft} Draft</span>
              </div>
            </Link>

            <Link
              href="/dashboard/konten/berita"
              className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle hover:border-indigo-500/40 shadow-xs space-y-2 group transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
                  Berita & Warta
                </span>
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 group-hover:scale-105 transition-transform">
                  <Newspaper className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark">
                {contentStats.posts.total}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-foreground/60">
                <span className="text-emerald-700 font-semibold">{contentStats.posts.published} Tayang</span>
                <span>&bull;</span>
                <span className="text-amber-700 font-semibold">{contentStats.posts.draft} Draft</span>
              </div>
            </Link>

            <Link
              href="/dashboard/konten/galeri"
              className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle hover:border-purple-500/40 shadow-xs space-y-2 group transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground/60">
                  Galeri Foto
                </span>
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-200 group-hover:scale-105 transition-transform">
                  <ImageIcon className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark">
                {contentStats.galleries.total}
              </div>
              <span className="text-[11px] text-foreground/60 block">
                {contentStats.galleries.totalPhotos} foto dokumentasi
              </span>
            </Link>

            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                  Total Draft Pending
                </span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-amber-600">
                {contentStats.events.draft + contentStats.posts.draft}
              </div>
              <span className="text-[11px] text-foreground/60 block">Memerlukan publikasi</span>
            </div>
          </div>

          {/* Recent Content Management Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recent Events */}
            <div className="rounded-3xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-border-subtle flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-cetiya-blue" />
                  <h3 className="font-serif text-sm sm:text-base font-bold text-cetiya-blue-dark">
                    Agenda Kegiatan Terkini
                  </h3>
                </div>
                <Link
                  href="/dashboard/konten/kegiatan"
                  className="text-xs font-semibold text-cetiya-blue hover:underline flex items-center gap-1"
                >
                  <span>Kelola</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-border-subtle text-xs">
                {recentEvents.length === 0 ? (
                  <p className="p-6 text-center text-foreground/60">Belum ada kegiatan terdaftar.</p>
                ) : (
                  recentEvents.map((e) => (
                    <div key={e.id} className="p-3.5 sm:px-5 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-semibold text-foreground truncate">{e.title}</p>
                        <p className="text-[11px] text-foreground/60">{formatDateIndo(e.start_date)} &bull; {e.location}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shrink-0 border ${
                          e.status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                        }`}
                      >
                        {e.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Posts */}
            <div className="rounded-3xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-border-subtle flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Newspaper className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-serif text-sm sm:text-base font-bold text-cetiya-blue-dark">
                    Warta & Berita Terkini
                  </h3>
                </div>
                <Link
                  href="/dashboard/konten/berita"
                  className="text-xs font-semibold text-cetiya-blue hover:underline flex items-center gap-1"
                >
                  <span>Kelola</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-border-subtle text-xs">
                {recentPosts.length === 0 ? (
                  <p className="p-6 text-center text-foreground/60">Belum ada berita terdaftar.</p>
                ) : (
                  recentPosts.map((p) => (
                    <div key={p.id} className="p-3.5 sm:px-5 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-semibold text-foreground truncate">{p.title}</p>
                        <p className="text-[11px] text-foreground/60">
                          {p.category} &bull; {formatDateIndo(p.published_at || p.created_at)}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shrink-0 border ${
                          p.status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick Menu Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Link
              href="/dashboard/konten/kegiatan"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-cetiya-blue/40 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-50 text-cetiya-blue">
                  <CalendarDays className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Kelola Kegiatan</h4>
                  <p className="text-[10px] text-foreground/60">Jadwal kebaktian & acara</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-cetiya-blue" />
            </Link>

            <Link
              href="/dashboard/konten/berita"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-indigo-500/40 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <Newspaper className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Kelola Berita</h4>
                  <p className="text-[10px] text-foreground/60">Warta Dhamma & artikel</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-indigo-600" />
            </Link>

            <Link
              href="/dashboard/konten/galeri"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-purple-500/40 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Kelola Galeri</h4>
                  <p className="text-[10px] text-foreground/60">Album foto kegiatan</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-purple-600" />
            </Link>

            <Link
              href="/dashboard/konten"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold/40 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark">
                  <Layers className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Pusat Konten</h4>
                  <p className="text-[10px] text-foreground/60">Ikhtisar publikasi media</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-aryavamsa-gold-dark" />
            </Link>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 4. ROLE = BENDAHARA VIEW (PRD Section 30.3) */}
      {/* ---------------------------------------------------------------------- */}
      {role === 'BENDAHARA' && financeStats && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Saldo Kas Bersih */}
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-cetiya-blue">
                  Saldo Kas Bersih
                </span>
                <div className="p-2 rounded-xl bg-blue-50 text-cetiya-blue border border-blue-200">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark truncate">
                {formatCurrency(financeStats.currentBalance)}
              </div>
              <span className="text-[11px] text-foreground/60 block">Pemasukan - Pengeluaran</span>
            </div>

            {/* Total Pemasukan Kas */}
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  Total Pemasukan
                </span>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-xl sm:text-2xl font-bold text-emerald-700 truncate">
                {formatCurrency(financeStats.totalIncome)}
              </div>
              <span className="text-[11px] text-foreground/60 block">Dana masuk tercatat</span>
            </div>

            {/* Total Pengeluaran Kas */}
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                  Total Pengeluaran
                </span>
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
                  <TrendingDown className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-xl sm:text-2xl font-bold text-rose-700 truncate">
                {formatCurrency(financeStats.totalExpense)}
              </div>
              <span className="text-[11px] text-foreground/60 block">Biaya operasional Cetiya</span>
            </div>

            {/* Antrean Verifikasi Donasi */}
            <Link
              href="/dashboard/keuangan/verifikasi"
              className={`p-4 sm:p-5 rounded-2xl border shadow-xs space-y-2 transition-all group ${
                financeStats.pendingCount > 0
                  ? 'bg-amber-50/70 border-amber-300 hover:border-amber-400'
                  : 'bg-surface border-border-subtle hover:border-border-subtle'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                  Menunggu Verifikasi
                </span>
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 group-hover:scale-105 transition-transform">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-amber-700">
                {financeStats.pendingCount}
              </div>
              <span className="text-[11px] text-amber-800/80 font-medium block">
                {financeStats.pendingCount > 0 ? 'Perlu tindakan segera &rarr;' : 'Semua transaksi terverifikasi'}
              </span>
            </Link>
          </div>

          {/* Pending Donations Queue (Actionable) */}
          <div className="rounded-3xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
            <div className="p-5 border-b border-border-subtle flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
                  Antrean Donasi Menunggu Verifikasi
                </h3>
              </div>
              <Link
                href="/dashboard/keuangan/verifikasi"
                className="text-xs font-semibold text-cetiya-blue hover:underline flex items-center gap-1"
              >
                <span>Buka Verifikasi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {financeStats.recentPendingDonations.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-semibold text-xs text-foreground">Tidak Ada Antrean Donasi Tertunda</p>
                <p className="text-[11px] text-foreground/60">
                  Seluruh bukti transfer donasi umat telah selesai diverifikasi oleh Bendahara.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border-subtle text-xs">
                {financeStats.recentPendingDonations.map((d: any) => (
                  <div
                    key={d.id}
                    className="p-4 hover:bg-surface-muted/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-cetiya-blue-dark">{d.reference_number}</span>
                        <span className="text-foreground/50">&bull;</span>
                        <span className="text-[11px] text-foreground/60">{formatDateTimeIndo(d.submitted_at)}</span>
                      </div>
                      <p className="font-medium text-foreground truncate">
                        Donatur: <strong className="text-foreground">{d.donor_name}</strong> &bull; Program:{' '}
                        {d.campaign?.title || 'Kebajikan Umum'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="font-serif text-base font-bold text-aryavamsa-gold-dark">
                        {formatCurrency(Number(d.amount))}
                      </span>
                      <Link
                        href={`/dashboard/keuangan/verifikasi/${d.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                      >
                        <span>Periksa Bukti</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Menu Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Link
              href="/dashboard/keuangan/verifikasi"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-amber-400 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Verifikasi Donasi</h4>
                  <p className="text-[10px] text-foreground/60">Bukti transfer donasi</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-amber-600" />
            </Link>

            <Link
              href="/dashboard/keuangan/pemasukan"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-emerald-500 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Catat Pemasukan</h4>
                  <p className="text-[10px] text-foreground/60">Buku kas kas masuk</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-emerald-600" />
            </Link>

            <Link
              href="/dashboard/keuangan/pengeluaran"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-rose-500 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Catat Pengeluaran</h4>
                  <p className="text-[10px] text-foreground/60">Biaya operasional</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-rose-600" />
            </Link>

            <Link
              href="/dashboard/keuangan/laporan"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-purple-500 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Laporan Kas</h4>
                  <p className="text-[10px] text-foreground/60">Buku Kas Umum periodik</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-purple-600" />
            </Link>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 5. ROLE = ADMIN VIEW (PRD Section 30.4) */}
      {/* ---------------------------------------------------------------------- */}
      {role === 'ADMIN' && (
        <div className="space-y-6">
          {/* High-level System Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Pengguna & Roles */}
            <Link
              href="/dashboard/admin/pengguna"
              className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle hover:border-purple-500/40 shadow-xs space-y-2 group transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-700">
                  Total Pengguna
                </span>
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-200 group-hover:scale-105 transition-transform">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark">
                {adminUsersCount.total}
              </div>
              <div className="text-[10px] text-foreground/60 flex items-center gap-1.5 truncate">
                <span>{adminUsersCount.admin} Admin</span> &bull;{' '}
                <span>{adminUsersCount.bendahara} Bendahara</span> &bull;{' '}
                <span>{adminUsersCount.mudaMudi} Muda-mudi</span>
              </div>
            </Link>

            {/* Program Donasi */}
            <Link
              href="/dashboard/admin/program-donasi"
              className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold/40 shadow-xs space-y-2 group transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-aryavamsa-gold-dark">
                  Program Donasi
                </span>
                <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark border border-aryavamsa-gold/30 group-hover:scale-105 transition-transform">
                  <Heart className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark">
                {adminCampaignsCount}
              </div>
              <span className="text-[11px] text-foreground/60 block">Program dana aktif & arsip</span>
            </Link>

            {/* Saldo Kas Sistem */}
            <Link
              href="/dashboard/keuangan"
              className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle hover:border-cetiya-blue/40 shadow-xs space-y-2 group transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-cetiya-blue">
                  Saldo Kas Sistem
                </span>
                <div className="p-2 rounded-xl bg-blue-50 text-cetiya-blue border border-blue-200 group-hover:scale-105 transition-transform">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-xl sm:text-2xl font-bold text-cetiya-blue-dark truncate">
                {financeStats ? formatCurrency(financeStats.currentBalance) : 'Rp 0'}
              </div>
              <span className="text-[11px] text-foreground/60 block">
                {financeStats?.pendingCount || 0} donasi pending verifikasi
              </span>
            </Link>

            {/* Publikasi Konten */}
            <Link
              href="/dashboard/konten"
              className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle hover:border-indigo-500/40 shadow-xs space-y-2 group transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                  Total Konten
                </span>
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 group-hover:scale-105 transition-transform">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark">
                {(contentStats?.events.total || 0) + (contentStats?.posts.total || 0)}
              </div>
              <span className="text-[11px] text-foreground/60 block">
                {contentStats?.events.total || 0} Kegiatan &bull; {contentStats?.posts.total || 0} Berita
              </span>
            </Link>
          </div>

          {/* Audit Logs Section */}
          <div className="rounded-3xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
            <div className="p-5 border-b border-border-subtle flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-purple-600" />
                <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
                  Aktivitas Sistem & Audit Log Terkini
                </h3>
              </div>
              <Link
                href="/dashboard/admin/audit-log"
                className="text-xs font-semibold text-purple-600 hover:underline flex items-center gap-1"
              >
                <span>Audit Log Lengkap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentAuditLogs.length === 0 ? (
              <div className="p-6 text-center text-foreground/60 text-xs">
                Belum ada aktivitas audit log yang tercatat.
              </div>
            ) : (
              <div className="divide-y divide-border-subtle text-xs">
                {recentAuditLogs.map((log: any) => (
                  <div
                    key={log.id}
                    className="p-3.5 sm:px-6 hover:bg-surface-muted/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">
                          {log.actor?.full_name || 'Sistem / Anonim'}
                        </span>
                        <span className="text-[10px] px-2 py-0.2 rounded-full bg-purple-50 text-purple-700 border border-purple-200 uppercase font-semibold">
                          {log.actor?.role || 'SISTEM'}
                        </span>
                      </div>
                      <p className="text-[11px] text-foreground/75 truncate">
                        Aksi: <strong className="text-cetiya-blue-dark font-mono">{log.action}</strong> &bull; Resource:{' '}
                        <span className="font-mono text-foreground/70">{log.resource_type}</span>
                      </p>
                    </div>

                    <div className="text-[11px] text-foreground/55 sm:text-right shrink-0">
                      {formatDateTimeIndo(log.created_at)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Menu Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <Link
              href="/dashboard/admin/pengguna"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-purple-400 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <Users className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Kelola Pengguna</h4>
                  <p className="text-[10px] text-foreground/60">Peran & hak akses</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-purple-600" />
            </Link>

            <Link
              href="/dashboard/admin/program-donasi"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark">
                  <Heart className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Program Donasi</h4>
                  <p className="text-[10px] text-foreground/60">Target & kampanye dana</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-aryavamsa-gold-dark" />
            </Link>

            <Link
              href="/dashboard/admin/metode-pembayaran"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-blue-400 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-cetiya-blue">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Rekening & QRIS</h4>
                  <p className="text-[10px] text-foreground/60">Kanal penyaluran dana</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-cetiya-blue" />
            </Link>

            <Link
              href="/dashboard/admin/pengaturan"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-border-subtle shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-surface-muted text-foreground/75">
                  <Settings className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Pengaturan</h4>
                  <p className="text-[10px] text-foreground/60">Konfigurasi website</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-foreground" />
            </Link>

            <Link
              href="/dashboard/admin/audit-log"
              className="p-4 rounded-2xl bg-surface border border-border-subtle hover:border-purple-400 shadow-2xs transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <History className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-cetiya-blue-dark">Audit Log</h4>
                  <p className="text-[10px] text-foreground/60">Rekam jejak sistem</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-foreground/40 group-hover:text-purple-600" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
