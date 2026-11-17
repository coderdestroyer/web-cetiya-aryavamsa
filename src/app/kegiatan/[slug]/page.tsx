import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { getPublicEventBySlug, getPublicEvents, isDonationFeatureEnabled } from '@/lib/public/actions'
import {
  Calendar,
  Clock,
  MapPin,
  ArrowLeft,
  Share2,
  Sparkles,
  UserCheck,
  ChevronRight,
  Info,
  HeartHandshake,
} from 'lucide-react'

export const revalidate = 60

interface KegiatanDetailPageProps {
  params: Promise<{ slug: string }>
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export default async function KegiatanDetailPage({ params }: KegiatanDetailPageProps) {
  const isDonationEnabled = await isDonationFeatureEnabled()
  const { slug } = await params
  const event = await getPublicEventBySlug(slug)

  if (!event) {
    notFound()
  }

  const allEvents = await getPublicEvents(4)
  const relatedEvents = allEvents.filter((e) => e.slug !== slug).slice(0, 3)

  const formattedDate = formatDate(event.start_date)

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar isDonationEnabled={isDonationEnabled} />

      <main className="flex-1">
        {/* Breadcrumb Header */}
        <section className="bg-surface border-b border-border-subtle py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs text-foreground/60 font-sans">
              <Link href="/" className="hover:text-cetiya-blue transition-colors">
                Beranda
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/kegiatan" className="hover:text-cetiya-blue transition-colors">
                Kegiatan
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground font-semibold truncate max-w-xs sm:max-w-md">
                {event.title}
              </span>
            </div>
          </div>
        </section>

        {/* Content Container */}
        <section className="py-10 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Back link */}
              <Link
                href="/kegiatan"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/70 hover:text-cetiya-blue transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Semua Kegiatan</span>
              </Link>

              {/* Poster Cover Image (Aspect Ratio 4:5 Poster View) */}
              <div className="relative aspect-[4/5] max-w-xl mx-auto w-full rounded-3xl overflow-hidden border border-border-subtle bg-surface-muted shadow-md">
                <Image
                  src={event.cover_image_url || '/images/kegiatan_puja_bakti.jpg'}
                  alt={event.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 600px"
                />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-surface/90 backdrop-blur-md text-buddha-bronze border border-aryavamsa-gold/40 shadow-xs">
                    {event.category || 'Agenda Cetiya'}
                  </span>
                </div>
              </div>

              {/* Title & Meta */}
              <div className="space-y-4">
                <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-cetiya-blue-dark leading-tight">
                  {event.title}
                </h1>
                
                {event.short_description && (
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed italic border-l-3 border-aryavamsa-gold pl-4 py-1 bg-surface-muted/50 rounded-r-xl">
                    &ldquo;{event.short_description}&rdquo;
                  </p>
                )}
              </div>

              {/* Full Description Content */}
              <div className="space-y-4 pt-4 border-t border-border-subtle">
                <h2 className="font-serif text-xl font-bold text-cetiya-blue-dark">
                  Deskripsi & Susunan Kegiatan
                </h2>
                <div className="text-sm sm:text-base text-foreground/80 leading-relaxed space-y-4 whitespace-pre-line">
                  {event.description || 'Tidak ada deskripsi detail tambahan untuk kegiatan ini.'}
                </div>
              </div>

              {/* Etiquette notice */}
              <div className="p-5 rounded-2xl bg-aryavamsa-gold-pale/50 border border-aryavamsa-gold/30 space-y-2">
                <div className="flex items-center gap-2 text-buddha-bronze font-semibold text-sm">
                  <Info className="w-4 h-4 text-aryavamsa-gold-dark shrink-0" />
                  <span>Tata Tertib & Panduan Mengikuti Kebaktian</span>
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed">
                  Umat dan simpatisan diharapkan hadir 15 menit sebelum kegiatan dimulai, berpakaian sopan dan rapi, menonaktifkan nada dering gawai saat puja bakti berlangsung, serta menjaga ketenangan suasana dhammasala.
                </p>
              </div>
            </div>

            {/* Sidebar Column */}
            <div className="space-y-6">
              {/* Event Schedule Card */}
              <div className="p-6 rounded-3xl bg-surface border-2 border-aryavamsa-gold/30 shadow-md space-y-5">
                <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-aryavamsa-gold-dark" />
                  Informasi Waktu & Lokasi
                </h3>

                <div className="space-y-4 text-xs sm:text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center shrink-0 border border-aryavamsa-gold/30">
                      <Calendar className="w-4 h-4 text-aryavamsa-gold-dark" />
                    </div>
                    <div>
                      <span className="block text-[11px] text-foreground/60 font-semibold uppercase tracking-wider">Tanggal Pelaksanaan</span>
                      <strong className="text-foreground">{formattedDate}</strong>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-surface-muted flex items-center justify-center shrink-0 border border-border-subtle">
                      <Clock className="w-4 h-4 text-zinc-500" />
                    </div>
                    <div>
                      <span className="block text-[11px] text-foreground/60 font-semibold uppercase tracking-wider">Waktu / Pukul</span>
                      <strong className="text-foreground">{event.time_text || 'Pukul 09:00 - 11:00 WIB'}</strong>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-surface-muted flex items-center justify-center shrink-0 border border-border-subtle">
                      <MapPin className="w-4 h-4 text-zinc-500" />
                    </div>
                    <div>
                      <span className="block text-[11px] text-foreground/60 font-semibold uppercase tracking-wider">Tempat / Ruang</span>
                      <strong className="text-foreground">{event.location}</strong>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-200">
                      <UserCheck className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <span className="block text-[11px] text-foreground/60 font-semibold uppercase tracking-wider">Partisipasi</span>
                      <strong className="text-foreground">Terbuka untuk Umum</strong>
                    </div>
                  </div>
                </div>

                {/* Conditional Donation Action Button (Only if linked campaign exists, is active, and donation feature is enabled) */}
                {isDonationEnabled && event.campaign && (
                  <div className="pt-4 border-t border-border-subtle space-y-2">
                    <span className="block text-[11px] text-foreground/60 font-semibold uppercase tracking-wider">
                      Dukungan Dana Paramita
                    </span>
                    <Link
                      href={`/donasi/${event.campaign.slug}`}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark active:bg-aryavamsa-gold-dark text-white text-xs font-semibold shadow-xs hover:shadow-md transition-all group"
                    >
                      <HeartHandshake className="w-4 h-4 text-white shrink-0 group-hover:scale-110 transition-transform" />
                      <span className="truncate">Salurkan Dana: {event.campaign.title}</span>
                    </Link>
                  </div>
                )}
              </div>

              {/* Related Events */}
              {relatedEvents.length > 0 && (
                <div className="p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
                  <h4 className="font-serif text-base font-bold text-cetiya-blue-dark">
                    Agenda Lainnya
                  </h4>
                  <div className="space-y-3.5">
                    {relatedEvents.map((rel) => (
                      <Link
                        key={rel.id}
                        href={`/kegiatan/${rel.slug}`}
                        className="group flex items-start gap-3 p-2.5 rounded-xl hover:bg-surface-muted transition-colors border border-transparent hover:border-border-subtle"
                      >
                        <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-surface-muted border border-border-subtle">
                          <Image
                            src={rel.cover_image_url || '/images/kegiatan_puja_bakti.jpg'}
                            alt={rel.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <h5 className="text-xs font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark truncate">
                            {rel.title}
                          </h5>
                          <p className="text-[11px] text-foreground/65 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-zinc-400" />
                            <span>{rel.time_text || 'Waktu terjadwal'}</span>
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </section>
      </main>

      <Footer isDonationEnabled={isDonationEnabled} />
    </div>
  )
}
