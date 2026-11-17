import Image from 'next/image'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { getPublicEvents, isDonationFeatureEnabled } from '@/lib/public/actions'
import { EmptyState } from '@/components/ui/EmptyState'
import { Calendar, Clock, MapPin, ArrowRight, Sparkles, UserCheck, ChevronRight } from 'lucide-react'

export const revalidate = 60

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

export default async function KegiatanPage() {
  const isDonationEnabled = await isDonationFeatureEnabled()
  const events = await getPublicEvents()

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar isDonationEnabled={isDonationEnabled} />

      <main className="flex-1">
        {/* Page Header */}
        <section className="bg-surface border-b border-border-subtle py-12 md:py-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-aryavamsa-gold/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-foreground/60 mb-4 font-sans">
              <Link href="/" className="hover:text-cetiya-blue transition-colors">
                Beranda
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground font-semibold">Kegiatan</span>
            </div>

            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
                <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold" />
                Jadwal & Agenda Kebajikan
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-cetiya-blue-dark">
                Kegiatan & Puja Bakti
              </h1>
              <p className="font-sans text-sm sm:text-base text-foreground/80 leading-relaxed">
                Temukan jadwal kebaktian rutin mingguan, kelas meditasi hening, sekolah minggu Buddhis untuk anak-anak, serta perayaan hari besar Buddhis di Cetiya Aryavamsa.
              </p>
            </div>
          </div>
        </section>

        {/* Events Listing */}
        <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          {events.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="Belum Ada Agenda Terjadwal"
              description="Saat ini belum ada jadwal kegiatan atau puja bakti baru yang dipublikasikan oleh pengurus Cetiya Aryavamsa. Silakan kunjungi kembali nanti."
              actionLabel="Kembali ke Beranda"
              actionHref="/"
            />
          ) : (
            <>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-border-subtle">
                <span className="text-sm font-semibold text-foreground/80">
                  Menampilkan {events.length} Agenda Tersedia
                </span>
                <span className="text-xs text-foreground/60">
                  Terbuka untuk Umum & Simpatisan
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {events.map((event) => {
              const formattedDate = formatDate(event.start_date)
              return (
                <article
                  key={event.id}
                  className="group flex flex-col rounded-2xl overflow-hidden border border-border-subtle bg-surface shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300"
                >
                  {/* Event Poster Frame (Aspect Ratio 4:5 Full View) */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-muted border-b border-border-subtle">
                    <Image
                      src={event.cover_image_url || '/images/kegiatan_puja_bakti.jpg'}
                      alt={event.title}
                      fill
                      className="object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-2xs backdrop-blur-md bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30">
                        {event.category || 'Agenda Cetiya'}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-surface/90 backdrop-blur-md text-foreground/80 border border-border-subtle shadow-2xs">
                        <UserCheck className="w-3 h-3 text-emerald-600" />
                        Terbuka Umum
                      </span>
                    </div>
                  </div>

                  {/* Event Content Details */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-2">
                      <h2 className="font-serif text-lg font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-1">
                        {event.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-foreground/75 line-clamp-2 leading-relaxed">
                        {event.short_description || event.description || 'Tidak ada deskripsi singkat.'}
                      </p>
                    </div>

                    {/* Schedule Info */}
                    <div className="pt-3.5 border-t border-border-subtle space-y-2 text-xs text-foreground/75">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-aryavamsa-gold-pale flex items-center justify-center shrink-0 border border-aryavamsa-gold/25">
                          <Calendar className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                        </div>
                        <span className="font-semibold text-foreground truncate">{formattedDate}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-surface-muted flex items-center justify-center shrink-0 border border-border-subtle">
                          <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        </div>
                        <span>{event.time_text || 'Waktu Terjadwal'}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-surface-muted flex items-center justify-center shrink-0 border border-border-subtle">
                          <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                        </div>
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>

                    {/* Action */}
                    <Link
                      href={`/kegiatan/${event.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-xl bg-surface-muted hover:bg-cetiya-blue hover:text-white text-cetiya-blue border border-border-subtle transition-all duration-200 shadow-2xs group-hover:border-cetiya-blue/40"
                    >
                      <span>Lihat Rincian Kegiatan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}
    </section>
      </main>

      <Footer isDonationEnabled={isDonationEnabled} />
    </div>
  )
}
