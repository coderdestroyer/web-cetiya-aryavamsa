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
    description: 'Pelafalan paritta suci, meditasi bimbingan, dan dhammadesana oleh Bhikkhu Sangha / Pandita.',
    badgeColor: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
  },
  {
    id: '2',
    title: 'Sekolah Minggu Buddhis (SMB)',
    category: 'Pendidikan Anak & Remaja',
    dayText: 'Setiap Hari Minggu',
    timeText: '09:00 - 10:30 WIB',
    location: 'Ruang Kelas Arya Dhamma',
    image: '/images/sekolah_minggu.jpg',
    description: 'Pembelajaran budi pekerti, kisah Jataka, dan kreativitas nilai-nilai luhur bagi generasi muda.',
    badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  },
  {
    id: '3',
    title: 'Latihan Meditasi & Diskusi Sutta',
    category: 'Pengembangan Batin',
    dayText: 'Setiap Rabu Malam',
    timeText: '19:30 - 21:00 WIB',
    location: 'Ruang Meditasi Hening',
    image: '/images/dana_paramita.jpg',
    description: 'Praktik Vipassana Bhavana bersama untuk melatih kesadaran penuh dan ketenangan batin dalam keseharian.',
    badgeColor: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
  },
]

export function EventsSection() {
  return (
    <section id="kegiatan" className="py-16 md:py-24 border-t border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50/50 dark:bg-zinc-950/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold tracking-wide uppercase border border-amber-500/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              Jadwal & Agenda
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Kegiatan & Informasi Cetiya
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              Jadwal kebaktian, pembinaan moral, dan pembinaan batin yang terbuka untuk seluruh umat dan simpatisan.
            </p>
          </div>

          <Link
            href="/kegiatan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors shrink-0 group"
          >
            <span>Semua Kegiatan</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {highlightEvents.map((event) => (
            <article
              key={event.id}
              className="group flex flex-col rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-background shadow-sm hover:shadow-xl hover:border-amber-500/30 transition-all duration-300"
            >
              {/* Event Image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <div className="absolute top-3 left-3">
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-md bg-white/80 dark:bg-black/70 ${event.badgeColor}`}>
                    {event.category}
                  </span>
                </div>
              </div>

              {/* Event Content */}
              <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                <div className="space-y-2.5">
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1">
                    {event.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {event.description}
                  </p>
                </div>

                {/* Event Schedule Info */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span className="font-medium text-foreground">{event.dayText}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>{event.timeText}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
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
