import Image from 'next/image'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { getPublicPosts, isDonationFeatureEnabled } from '@/lib/public/actions'
import { EmptyState } from '@/components/ui/EmptyState'
import { Newspaper, Calendar, ArrowRight, User, ChevronRight } from 'lucide-react'

export const revalidate = 60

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

export default async function BeritaPage() {
  const isDonationEnabled = await isDonationFeatureEnabled()
  const posts = await getPublicPosts()

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar isDonationEnabled={isDonationEnabled} />

      <main className="flex-1">
        {/* Header Hero */}
        <section className="bg-surface border-b border-border-subtle py-12 md:py-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-aryavamsa-gold/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-foreground/60 mb-4 font-sans">
              <Link href="/" className="hover:text-cetiya-blue transition-colors">
                Beranda
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground font-semibold">Berita & Warta</span>
            </div>

            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
                <Newspaper className="w-3.5 h-3.5 text-aryavamsa-gold" />
                Kabar Cetiya & Dhamma
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-cetiya-blue-dark">
                Berita, Artikel & Pengumuman
              </h1>
              <p className="font-sans text-sm sm:text-base text-foreground/80 leading-relaxed">
                Kumpulan kabar terkini seputar kegiatan komunitas Cetiya Aryavamsa, pengumuman penting, serta pesan kebajikan untuk membimbing keseharian umat.
              </p>
            </div>
          </div>
        </section>

        {/* Posts Grid */}
        <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          {posts.length === 0 ? (
            <EmptyState
              icon={Newspaper}
              title="Belum Ada Berita Terbaru"
              description="Saat ini belum ada warta atau artikel yang dipublikasikan oleh pengurus Cetiya Aryavamsa. Silakan kunjungi kembali nanti."
              actionLabel="Kembali ke Beranda"
              actionHref="/"
            />
          ) : (
            <>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-border-subtle">
                <span className="text-sm font-semibold text-foreground/80">
                  Menampilkan {posts.length} Publikasi
                </span>
                <span className="text-xs text-foreground/60">
                  Warta Resmi Cetiya Aryavamsa
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {posts.map((item) => (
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
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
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

                        <h2 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-2 leading-snug">
                          {item.title}
                        </h2>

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
            </>
          )}
        </section>
      </main>

      <Footer isDonationEnabled={isDonationEnabled} />
    </div>
  )
}
