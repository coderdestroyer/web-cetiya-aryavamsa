import Image from 'next/image'
import Link from 'next/link'
import { Newspaper, Calendar, ArrowRight, User } from 'lucide-react'
import type { PublicPostItem } from '@/lib/public/actions'
import { EmptyState } from '@/components/ui/EmptyState'

interface NewsSectionProps {
  posts?: PublicPostItem[]
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export function NewsSection({ posts = [] }: NewsSectionProps) {
  const items = posts.slice(0, 3)

  return (
    <section id="berita" className="py-16 md:py-24 border-t border-border-subtle bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
              <Newspaper className="w-3.5 h-3.5 text-aryavamsa-gold" />
              Warta & Berita Cetiya
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Kabar Dhamma & Pengumuman
            </h2>
            <p className="font-sans text-sm sm:text-base text-foreground/80">
              Informasi terkini seputar kegiatan komunitas, pesan kebajikan, dan agenda organisasi Cetiya.
            </p>
          </div>

          <Link
            href="/berita"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-colors shrink-0 group font-sans"
          >
            <span>Arsip Berita & Warta</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* News Cards Grid */}
        {items.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Belum Ada Berita Terbaru"
            description="Saat ini belum ada artikel warta atau pengumuman yang dipublikasikan. Silakan periksa kembali di lain waktu."
            actionLabel="Jelajahi Jadwal Kegiatan"
            actionHref="#kegiatan"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 font-sans">
            {items.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col rounded-2xl overflow-hidden border border-border-subtle bg-surface shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300"
              >
                {/* Image Frame */}
                <div className="relative aspect-[16/10] w-full bg-surface-muted overflow-hidden border-b border-border-subtle">
                  <Image
                    src={item.cover_image_url || '/images/cetiya_hero.jpg'}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-104 transition-transform duration-500 ease-out"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold border shadow-2xs backdrop-blur-md bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30">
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
                        {formatDate(item.published_at || item.created_at)}
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-zinc-400" />
                        {item.author_name || 'Pengurus Cetiya'}
                      </span>
                    </div>

                    <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-foreground/75 line-clamp-2 leading-relaxed">
                      {item.summary || item.content?.slice(0, 140)}
                    </p>
                  </div>

                  <Link
                    href={`/berita/${item.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cetiya-blue group-hover:text-aryavamsa-gold-dark transition-colors pt-2 border-t border-border-subtle"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>
    </section>
  )
}
