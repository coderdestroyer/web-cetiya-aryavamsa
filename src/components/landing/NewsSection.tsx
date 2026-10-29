import Image from 'next/image'
import Link from 'next/link'
import { Newspaper, Calendar, ArrowRight, User } from 'lucide-react'

interface NewsItem {
  id: string
  title: string
  category: string
  date: string
  author: string
  excerpt: string
  image: string
  badgeStyle: string
}

const newsList: NewsItem[] = [
  {
    id: '1',
    title: 'Persiapan Menyambut Rangkaian Hari Suci Trisuci Waisak 2570 TB',
    category: 'Hari Raya Buddhis',
    date: '28 Oktober 2026',
    author: 'Pengurus Cetiya',
    excerpt: 'Panitia Waisak Cetiya Aryavamsa mengundang segenap umat untuk berpartisipasi dalam perayaan puja pelita, pradaksina, dan meditasi detik-detik Waisak.',
    image: '/images/cetiya_hero.jpg',
    badgeStyle: 'bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30',
  },
  {
    id: '2',
    title: 'Aksi Peduli Kasih: Bakti Sosial & Donor Darah Bersama PMI',
    category: 'Kegiatan Sosial',
    date: '20 Oktober 2026',
    author: 'Muda-Mudi Aryavamsa',
    excerpt: 'Wujud nyata praktik cinta kasih (Metta) melalui sumbangsih darah dan pembagian paket sembako bagi masyarakat sekitar cetiya yang membutuhkan.',
    image: '/images/kegiatan_puja_bakti.jpg',
    badgeStyle: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  {
    id: '3',
    title: 'Pembukaan Pendaftaran Kelas Bimbingan Meditasi Sadar Batin Pemula',
    category: 'Kelas Dhamma',
    date: '15 Oktober 2026',
    author: 'Pandita Dhamma',
    excerpt: 'Program pembimbingan intensif 4 sesi untuk melatih teknik dasar Anapanasati dan relaksasi pikiran dalam menghadapi stres kehidupan sehari-hari.',
    image: '/images/dana_paramita.jpg',
    badgeStyle: 'bg-blue-50 text-cetiya-blue-dark border-blue-200',
  },
]

export function NewsSection() {
  return (
    <section id="berita" className="py-16 md:py-24 border-t border-border-subtle bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
              <Newspaper className="w-3.5 h-3.5 text-aryavamsa-gold" />
              Warta & Pengumuman
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Kabar Terbaru Cetiya Aryavamsa
            </h2>
            <p className="font-sans text-sm sm:text-base text-foreground/80">
              Informasi terkini mengenai pengumuman perayaan, bakti sosial, serta warta kebajikan keluarga besar cetiya.
            </p>
          </div>

          <Link
            href="/berita"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-colors shrink-0 group font-sans"
          >
            <span>Semua Warta & Berita</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* News Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 font-sans">
          {newsList.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col rounded-2xl overflow-hidden border border-border-subtle bg-surface shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300"
            >
              {/* Image Frame */}
              <div className="relative aspect-[16/10] w-full bg-surface-muted overflow-hidden border-b border-border-subtle">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-104 transition-transform duration-500 ease-out"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-2xs backdrop-blur-md ${item.badgeStyle}`}>
                  {item.category}
                </span>
              </div>

              {/* Content */}
              <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                <div className="space-y-2.5">
                  {/* Metadata */}
                  <div className="flex items-center gap-3 text-[11px] text-foreground/65">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                      {item.date}
                    </span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      {item.author}
                    </span>
                  </div>

                  <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-2 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-foreground/75 line-clamp-2 leading-relaxed">
                    {item.excerpt}
                  </p>
                </div>

                <Link
                  href={`/berita?id=${item.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cetiya-blue group-hover:text-aryavamsa-gold-dark transition-colors pt-2 border-t border-border-subtle"
                >
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  )
}
