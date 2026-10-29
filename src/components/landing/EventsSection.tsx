import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Clock, MapPin, ArrowRight, Sparkles, UserCheck } from 'lucide-react'

interface EventItem {
  id: string
  title: string
  category: string
  statusText: string
  dayText: string
  timeText: string
  location: string
  image: string
  description: string
  badgeStyle: string
}

const highlightEvents: EventItem[] = [
  {
    id: '1',
    title: 'Puja Bakti Umum & Ceramah Dhamma',
    category: 'Rutin Mingguan',
    statusText: 'Terbuka Umum',
    dayText: 'Setiap Hari Minggu',
    timeText: '09:00 - 11:00 WIB',
    location: 'Dhammasala Utama Cetiya Aryavamsa',
    image: '/images/kegiatan_puja_bakti.jpg',
    description: 'Pelafalan paritta suci, meditasi bimbingan, serta pembabaran Dhamma mendalam oleh Bhikkhu Sangha / Pandita tamu.',
    badgeStyle: 'bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30',
  },
  {
    id: '2',
    title: 'Sekolah Minggu Buddhis (SMB)',
    category: 'Pendidikan Anak & Remaja',
    statusText: 'Usia 5 - 17 Thn',
    dayText: 'Setiap Hari Minggu',
    timeText: '09:00 - 10:30 WIB',
    location: 'Ruang Kelas Arya Dhamma',
    image: '/images/sekolah_minggu.jpg',
    description: 'Penanaman budi pekerti luhur, kisah inspiratif Jataka, pengenalan bahasa Pali dasar, dan lagu-lagu Dhamma ceria.',
    badgeStyle: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    id: '3',
    title: 'Latihan Meditasi & Diskusi Sutta',
    category: 'Pengembangan Batin',
    statusText: 'Kelas Malam',
    dayText: 'Setiap Rabu Malam',
    timeText: '19:30 - 21:00 WIB',
    location: 'Ruang Meditasi Hening',
    image: '/images/dana_paramita.jpg',
    description: 'Praktik Vipassana Bhavana bersama untuk menenangkan batin dan melatih kesadaran penuh (*mindfulness*) dalam keseharian.',
    badgeStyle: 'bg-blue-50 text-cetiya-blue-dark border-blue-200',
  },
]

export function EventsSection() {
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 font-sans">
          {highlightEvents.map((event) => (
            <article
              key={event.id}
              className="group flex flex-col rounded-2xl overflow-hidden border border-border-subtle bg-surface shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300"
            >
              {/* Event Image Frame */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted border-b border-border-subtle">
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  className="object-cover group-hover:scale-104 transition-transform duration-500 ease-out"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                
                {/* Clean Top Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-2xs backdrop-blur-md ${event.badgeStyle}`}>
                    {event.category}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-surface/90 backdrop-blur-md text-foreground/80 border border-border-subtle shadow-2xs">
                    <UserCheck className="w-3 h-3 text-emerald-600" />
                    {event.statusText}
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
                    {event.description}
                  </p>
                </div>

                {/* Event Schedule Info Pills */}
                <div className="pt-3.5 border-t border-border-subtle space-y-2 text-xs text-foreground/75">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-aryavamsa-gold-pale flex items-center justify-center shrink-0 border border-aryavamsa-gold/25">
                      <Calendar className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    </div>
                    <span className="font-semibold text-foreground">{event.dayText}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-surface-muted flex items-center justify-center shrink-0 border border-border-subtle">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <span>{event.timeText}</span>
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
                  href={`/kegiatan?id=${event.id}`}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-xl bg-surface-muted hover:bg-cetiya-blue hover:text-white text-cetiya-blue border border-border-subtle transition-all duration-200 shadow-2xs group-hover:border-cetiya-blue/40"
                >
                  <span>Detail & Informasi Kegiatan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  )
}
