import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getContentOverviewStats } from '@/lib/content/actions'
import {
  CalendarDays,
  Newspaper,
  Image as ImageIcon,
  ArrowRight,
  Sparkles,
  Layers,
  FileCheck,
  Clock,
  ShieldCheck,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ContentDashboardPage() {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'MUDA_MUDI' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const stats = await getContentOverviewStats()

  return (
    <div className="space-y-8 font-sans">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cetiya-blue-dark via-cetiya-blue to-cetiya-blue-light p-6 sm:p-8 text-white shadow-md">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-aryavamsa-gold-light text-xs font-semibold tracking-wide uppercase border border-white/15 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            Portal Pengurus Konten Cetiya
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
            Pusat Publikasi Dhamma & Kegiatan
          </h1>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
            Selamat berkarya, <strong>{authData.profile.full_name}</strong> ({authData.profile.role}). Bagikan informasi puja bakti, warta kegiatan, dan dokumentasi visual bagi seluruh umat dalam semangat kebajikan.
          </p>
        </div>

        {/* Decorative Buddhist wheel background accent */}
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-64 h-64 rounded-full bg-aryavamsa-gold/10 blur-2xl pointer-events-none" />
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Kegiatan KPI */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-aryavamsa-gold-pale text-buddha-bronze">
              <CalendarDays className="w-5 h-5 text-aryavamsa-gold-dark" />
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {stats.events.published} Terbit
            </span>
          </div>
          <div>
            <span className="font-serif text-3xl font-bold text-cetiya-blue-dark">
              {stats.events.total}
            </span>
            <span className="text-xs text-zinc-500 block mt-0.5">Total Kegiatan & Puja Bakti</span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-[11px] text-zinc-500 flex items-center justify-between">
            <span>{stats.events.draft} Draft internal</span>
            <span>{stats.events.archived} Diarsipkan</span>
          </div>
        </div>

        {/* Berita KPI */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-blue-50 text-cetiya-blue">
              <Newspaper className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {stats.posts.published} Terbit
            </span>
          </div>
          <div>
            <span className="font-serif text-3xl font-bold text-cetiya-blue-dark">
              {stats.posts.total}
            </span>
            <span className="text-xs text-zinc-500 block mt-0.5">Warta & Pengumuman</span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-[11px] text-zinc-500 flex items-center justify-between">
            <span>{stats.posts.berita} Liputan Warta</span>
            <span>{stats.posts.pengumuman} Pengumuman</span>
          </div>
        </div>

        {/* Galeri KPI */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700">
              <ImageIcon className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
              {stats.galleries.totalPhotos} Foto Aktif
            </span>
          </div>
          <div>
            <span className="font-serif text-3xl font-bold text-cetiya-blue-dark">
              {stats.galleries.total}
            </span>
            <span className="text-xs text-zinc-500 block mt-0.5">Album Dokumentasi</span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-[11px] text-zinc-500 flex items-center justify-between">
            <span>Tersimpan di Supabase Storage</span>
            <span>Publik</span>
          </div>
        </div>
      </div>

      {/* Module Navigation Hub Cards */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold text-cetiya-blue-dark">
          Modul Pengelolaan Konten
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Kelola Kegiatan */}
          <Link
            href="/dashboard/konten/kegiatan"
            className="p-5 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer space-y-4"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-buddha-bronze group-hover:scale-110 transition-transform">
                <CalendarDays className="w-5 h-5 text-aryavamsa-gold-dark" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark group-hover:text-cetiya-blue transition-colors">
                  Kelola Kegiatan & Puja Bakti
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Jadwalkan kebaktian mingguan, ceramah Dhamma, hari raya Waisak/Asadha, serta kelola status publikasi draft dan arsip.
                </p>
              </div>
            </div>

            <div className="flex items-center text-xs font-semibold text-cetiya-blue group-hover:translate-x-1 transition-transform gap-1">
              <span>Buka Modul Kegiatan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Card 2: Kelola Berita & Warta */}
          <Link
            href="/dashboard/konten/berita"
            className="p-5 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer space-y-4"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-cetiya-blue group-hover:scale-110 transition-transform">
                <Newspaper className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark group-hover:text-cetiya-blue transition-colors">
                  Kelola Warta & Berita
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Tulis artikel liputan acara, rilis pengumuman pengurus Cetiya, serta publikasikan pesan inspiratif bagi umat.
                </p>
              </div>
            </div>

            <div className="flex items-center text-xs font-semibold text-cetiya-blue group-hover:translate-x-1 transition-transform gap-1">
              <span>Buka Modul Berita</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Card 3: Kelola Galeri Foto */}
          <Link
            href="/dashboard/konten/galeri"
            className="p-5 rounded-2xl bg-surface border border-border-subtle hover:border-aryavamsa-gold shadow-xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer space-y-4"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700 group-hover:scale-110 transition-transform">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-cetiya-blue-dark group-hover:text-cetiya-blue transition-colors">
                  Kelola Galeri Foto
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Unggah album dokumentasi visual kegiatan, kaitkan dengan jadwal acara, dan tambahkan takarir foto (*caption*).
                </p>
              </div>
            </div>

            <div className="flex items-center text-xs font-semibold text-cetiya-blue group-hover:translate-x-1 transition-transform gap-1">
              <span>Buka Modul Galeri</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>
      </div>

      {/* Guidelines Accordion / Box for Muda-Mudi */}
      <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-buddha-bronze">
          <ShieldCheck className="w-4 h-4 text-aryavamsa-gold-dark" />
          <span>Panduan Etika Publikasi Sesuai PRD</span>
        </div>
        <p className="text-xs text-foreground/75 leading-relaxed">
          Sebagai pengurus konten (Role <strong>MUDA_MUDI</strong> & <strong>ADMIN</strong>), pastikan materi foto beresolusi jelas, narasi berita bernuansa damai dan santun, serta jadwal kegiatan telah dikonfirmasi bersama pengurus harian sebelum dialihkan statusnya ke <code>PUBLISHED</code>.
        </p>
      </div>
    </div>
  )
}
