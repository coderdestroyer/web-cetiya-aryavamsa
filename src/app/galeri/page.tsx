import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { GalleryGrid } from '@/components/gallery/GalleryGrid'
import { getPublicGalleries, isDonationFeatureEnabled } from '@/lib/public/actions'
import { Images, ChevronRight } from 'lucide-react'

export const revalidate = 60

export default async function GaleriPage() {
  const isDonationEnabled = await isDonationFeatureEnabled()
  const galleries = await getPublicGalleries()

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
              <span className="text-foreground font-semibold">Galeri & Dokumentasi</span>
            </div>

            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
                <Images className="w-3.5 h-3.5 text-aryavamsa-gold" />
                Arsip Dokumentasi Visual
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-cetiya-blue-dark">
                Galeri & Kenangan Kebajikan
              </h1>
              <p className="font-sans text-sm sm:text-base text-foreground/80 leading-relaxed">
                Dokumentasi momen kebaktian bersama, perayaan hari besar Buddhis, kegiatan Sekolah Minggu, bakti sosial, serta keindahan ruang ibadah Cetiya Aryavamsa.
              </p>
            </div>
          </div>
        </section>

        {/* Gallery Albums Listing */}
        <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-border-subtle">
            <span className="text-sm font-semibold text-foreground/80">
              {galleries.length} Album Dokumentasi
            </span>
            <span className="text-xs text-foreground/60">
              Klik pada album untuk melihat foto lengkap
            </span>
          </div>

          <GalleryGrid galleries={galleries} />
        </section>
      </main>

      <Footer isDonationEnabled={isDonationEnabled} />
    </div>
  )
}
