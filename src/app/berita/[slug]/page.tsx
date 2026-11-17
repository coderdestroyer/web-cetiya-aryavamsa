import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { getPublicPostBySlug, getPublicPosts, isDonationFeatureEnabled } from '@/lib/public/actions'
import {
  Calendar,
  User,
  ArrowLeft,
  ChevronRight,
  Share2,
  Newspaper,
  Sparkles,
} from 'lucide-react'

export const revalidate = 60

interface BeritaDetailPageProps {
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

export default async function BeritaDetailPage({ params }: BeritaDetailPageProps) {
  const isDonationEnabled = await isDonationFeatureEnabled()
  const { slug } = await params
  const [post, allPosts] = await Promise.all([
    getPublicPostBySlug(slug),
    getPublicPosts(5),
  ])

  if (!post) {
    notFound()
  }

  const related = allPosts.filter((p) => p.slug !== slug).slice(0, 3)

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
              <Link href="/berita" className="hover:text-cetiya-blue transition-colors">
                Berita & Warta
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground font-semibold truncate max-w-xs sm:max-w-md">
                {post.title}
              </span>
            </div>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-10 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Main Article (8 cols) */}
            <article className="lg:col-span-8 space-y-8">
              {/* Back Link */}
              <Link
                href="/berita"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/70 hover:text-cetiya-blue transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Berita & Pengumuman</span>
              </Link>

              {/* Title & Metadata */}
              <div className="space-y-4">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-aryavamsa-gold-pale text-buddha-bronze border border-aryavamsa-gold/30">
                  {post.category}
                </span>

                <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-cetiya-blue-dark leading-tight">
                  {post.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs text-foreground/70 pt-2 border-y border-border-subtle py-3">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-aryavamsa-gold-dark" />
                    {formatDate(post.published_at || post.created_at)}
                  </span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1.5">
                    <User className="w-4 h-4 text-zinc-400" />
                    Penulis: <strong className="text-foreground">{post.author_name || 'Pengurus Cetiya'}</strong>
                  </span>
                </div>
              </div>

              {/* Cover Image Frame */}
              <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-border-subtle bg-surface-muted shadow-md">
                <Image
                  src={post.cover_image_url || '/images/cetiya_hero.jpg'}
                  alt={post.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 800px"
                />
              </div>

              {/* Summary Lead */}
              {post.summary && (
                <div className="text-sm sm:text-base text-foreground/80 leading-relaxed italic border-l-4 border-aryavamsa-gold pl-4 py-2 bg-surface-muted/50 rounded-r-2xl">
                  {post.summary}
                </div>
              )}

              {/* Full Content Body */}
              <div className="space-y-5 text-sm sm:text-base text-foreground/85 leading-relaxed whitespace-pre-line pt-2">
                {post.content}
              </div>

              {/* Article Footer Card */}
              <div className="p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-buddha-bronze font-semibold text-sm">
                  <Sparkles className="w-4 h-4 text-aryavamsa-gold-dark" />
                  <span>Diterbitkan oleh Cetiya Aryavamsa</span>
                </div>
                <p className="text-xs text-foreground/75 leading-relaxed">
                  Informasi ini disiarkan secara resmi untuk seluruh umat dan masyarakat umum. Dukung kegiatan dan pelayanan Dhamma kami melalui penyaluran dana paramita.
                </p>
                <div className="pt-2">
                  <Link
                    href="/donasi"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-aryavamsa-gold-dark hover:underline"
                  >
                    <span>Salurkan Dukungan Dana Paramita &rarr;</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* Sidebar (4 cols) */}
            {related.length > 0 && (
              <aside className="lg:col-span-4 space-y-6">
                <div className="p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
                  <h3 className="font-serif text-base font-bold text-cetiya-blue-dark flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-aryavamsa-gold-dark" />
                    Warta Lainnya
                  </h3>

                  <div className="space-y-4">
                    {related.map((item) => (
                      <Link
                        key={item.id}
                        href={`/berita/${item.slug}`}
                        className="group flex gap-3 p-2.5 rounded-xl hover:bg-surface-muted transition-colors border border-transparent hover:border-border-subtle"
                      >
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-surface-muted border border-border-subtle">
                          <Image
                            src={item.cover_image_url || '/images/cetiya_hero.jpg'}
                            alt={item.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <span className="text-[10px] font-semibold text-buddha-bronze uppercase">
                            {item.category}
                          </span>
                          <h4 className="text-xs font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark line-clamp-2">
                            {item.title}
                          </h4>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </aside>
            )}

          </div>
        </section>
      </main>

      <Footer isDonationEnabled={isDonationEnabled} />
    </div>
  )
}
