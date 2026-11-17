import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Clock, MapPin, ArrowRight, Sparkles, UserCheck } from 'lucide-react'
import type { PublicEventItem } from '@/lib/public/actions'
import { EmptyState } from '@/components/ui/EmptyState'

interface EventsSectionProps {
  events?: PublicEventItem[]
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

export function EventsSection({ events = [] }: EventsSectionProps) {
  // If no events passed, render nothing or fallback handled by caller
  const items = events.slice(0, 3)

  return (
    <section id="kegiatan" className="py-16 md:py-24 border-t border-border-subtle bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
              <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold" />
              Jadwal Kebaktian & Kegiatan
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Agenda Kebajikan & Puja Bakti
            </h2>
            <p className="font-sans text-sm sm:text-base text-foreground/80">
              Kegiatan rutin dan pembinaan moralitas terbuka ramah bagi seluruh umat, keluarga, dan simpatisan Dhamma.
            </p>
          </div>

          <Link
            href="/kegiatan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-colors shrink-0 group font-sans"
          >
            <span>Semua Kegiatan & Agenda</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Events Grid */}
        {items.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Belum Ada Agenda Terjadwal"
            description="Saat ini belum ada jadwal kebaktian atau agenda kegiatan baru yang dipublikasikan. Silakan pantau kembali secara berkala."
            actionLabel="Hubungi Sekretariat Cetiya"
            actionHref="#tentang"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 font-sans">
            {items.map((event) => {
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
                    
                    {/* Clean Top Badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-2xs backdrop-blur-md bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30">
                        {event.category || 'Agenda Cetiya'}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-surface/90 backdrop-blur-md text-foreground/80 border border-border-subtle shadow-2xs">
                        <UserCheck className="w-3 3 text-emerald-600" />
                        Terbuka Umum
                      </span>
                    </div>
                  </div>

                  {/* Event Content Details */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-1">
                        {event.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-foreground/75 line-clamp-2 leading-relaxed">
                        {event.short_description || event.description || 'Tidak ada deskripsi singkat.'}
                      </p>
                    </div>

                    {/* Event Schedule Info Pills */}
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
                        <span>{event.time_text || 'Waktu terjadwal'}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-surface-muted flex items-center justify-center shrink-0 border border-border-subtle">
                          <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                        </div>
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>

                    {/* Card Action Link */}
                    <Link
                      href={`/kegiatan/${event.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-xl bg-surface-muted hover:bg-cetiya-blue hover:text-white text-cetiya-blue border border-border-subtle transition-all duration-200 shadow-2xs group-hover:border-cetiya-blue/40"
                    >
                      <span>Detail & Informasi Kegiatan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* Mobile View All Button */}
        {items.length > 0 && (
          <div className="mt-8 text-center md:hidden">
            <Link
              href="/kegiatan"
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-cetiya-blue font-semibold text-xs transition-all shadow-2xs"
            >
              <span>Lihat Semua Kegiatan & Agenda</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

      </div>
    </section>
  )
}
