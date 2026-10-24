import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Clock, MapPin, ArrowRight, Sparkles } from 'lucide-react'

interface EventItem {
  id: string
  title: string
  category: string
  timeText: string
  dayText: string
  location: string
  image: string
  description: string
  badgeColor: string
}

const highlightEvents: EventItem[] = [
  {
    id: '1',
    title: 'Puja Bakti Umum & Ceramah Dhamma',
    category: 'Rutin Mingguan',
    dayText: 'Setiap Hari Minggu',
    timeText: '09:00 - 11:00 WIB',
    location: 'Dhammasala Utama Cetiya Aryavamsa',
    image: '/images/kegiatan_puja_bakti.jpg',
    description: 'Pelafalan paritta suci, meditasi bimbingan, dan pembabaran Dhamma oleh Bhikkhu Sangha / Pandita.',
    badgeColor: 'bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30',
  },
  {
    id: '2',
    title: 'Sekolah Minggu Buddhis (SMB)',
    category: 'Pendidikan Anak & Remaja',
    dayText: 'Setiap Hari Minggu',
    timeText: '09:00 - 10:30 WIB',
    location: 'Ruang Kelas Arya Dhamma',
    image: '/images/sekolah_minggu.jpg',
    description: 'Pembelajaran budi pekerti luhur, kisah Jataka inspiratif, dan kreativitas nilai-nilai kebajikan.',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    id: '3',
    title: 'Latihan Meditasi & Diskusi Sutta',
    category: 'Pengembangan Batin',
    dayText: 'Setiap Rabu Malam',
    timeText: '19:30 - 21:00 WIB',
    location: 'Ruang Meditasi Hening',
    image: '/images/dana_paramita.jpg',
    description: 'Praktik Vipassana Bhavana bersama untuk melatih ketenangan batin dan kesadaran penuh dalam keseharian.',
    badgeColor: 'bg-blue-50 text-cetiya-blue-dark border-blue-200',
  },
]

export function EventsSection() {
  return (
    <section id="kegiatan" className="py-16 md:py-24 border-t border-border-subtle bg-surface-muted/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
              <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold" />
              Jadwal & Agenda Kebaktian
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Kegiatan & Informasi Cetiya
            </h2>
            <p className="font-sans text-sm sm:text-base text-foreground/80">
              Jadwal kebaktian, pembinaan moralitas, dan kelas Dhamma yang terbuka hangat untuk seluruh umat dan simpatisan.
            </p>
          </div>

          <Link
            href="/kegiatan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cetiya-blue hover:text-cetiya-blue-light transition-colors shrink-0 group font-sans"
          >
            <span>Semua Kegiatan</span>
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
              {/* Event Image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted">
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <div className="absolute top-3 left-3">
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-2xs backdrop-blur-md ${event.badgeColor}`}>
                    {event.category}
                  </span>
                </div>
              </div>

              {/* Event Content */}
              <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-1">
                    {event.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-foreground/75 line-clamp-2 leading-relaxed">
                    {event.description}
                  </p>
                </div>

                {/* Event Schedule Info */}
                <div className="pt-3.5 border-t border-border-subtle space-y-2 text-xs text-foreground/70">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-aryavamsa-gold shrink-0" />
                    <span className="font-medium text-foreground">{event.dayText}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span>{event.timeText}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span className="truncate">{event.location}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  )
}
