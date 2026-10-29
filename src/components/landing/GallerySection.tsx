'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Images, ZoomIn, X, Sparkles, ArrowRight } from 'lucide-react'

interface GalleryItem {
  id: string
  title: string
  category: string
  image: string
  description?: string
}

const galleryItems: GalleryItem[] = [
  {
    id: '1',
    title: 'Dhammasala Utama & Altar Buddha Sakyamuni',
    category: 'Ruang Suci',
    image: '/images/cetiya_hero.jpg',
    description: 'Ruang sakral yang damai untuk puja bakti, pelafalan paritta suci, serta latihan meditasi hening umat.',
  },
  {
    id: '2',
    title: 'Puja Bakti Bersama & Pelafalan Paritta Suci',
    category: 'Kegiatan Kebaktian',
    image: '/images/kegiatan_puja_bakti.jpg',
    description: 'Kebersamaan umat dalam melafalkan paritta perlindungan dan mendengarkan ceramah Dhamma.',
  },
  {
    id: '3',
    title: 'Pelita & Persembahan Teratai di Hadapan Altar',
    category: 'Spiritualitas & Dana',
    image: '/images/dana_paramita.jpg',
    description: 'Penyalaan pelita sebagai simbol penerang kegelapan batin dengan cahaya Dhamma.',
  },
  {
    id: '4',
    title: 'Sekolah Minggu Buddhis: Kelas Budi Pekerti Anak',
    category: 'Pendidikan Anak',
    image: '/images/sekolah_minggu.jpg',
    description: 'Aktivitas belajar nilai-nilai moralitas luhur dan kreativitas anak-anak dalam suasana ceria.',
  },
]

export function GallerySection() {
  const [activeImage, setActiveImage] = useState<GalleryItem | null>(null)

  return (
    <section id="galeri" className="py-16 md:py-24 border-t border-border-subtle bg-surface-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
              <Images className="w-3.5 h-3.5 text-aryavamsa-gold" />
              Dokumentasi & Galeri Visual
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Momen Kebajikan di Cetiya Aryavamsa
            </h2>
            <p className="font-sans text-sm sm:text-base text-foreground/80">
              Dokumentasi kebersamaan, perayaan hari besar Buddhis, dan aktivitas pembinaan batin umat.
            </p>
          </div>

          <Link
            href="/galeri"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-colors shrink-0 group font-sans"
          >
            <span>Semua Foto & Dokumentasi</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Gallery Grid - Bright theme framed cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-sans">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveImage(item)}
              className="group flex flex-col rounded-2xl overflow-hidden border border-border-subtle bg-surface p-2.5 shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300 cursor-pointer"
            >
              {/* Image Frame */}
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-surface-muted">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-106 transition-transform duration-500 ease-out"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                
                {/* Floating Zoom indicator */}
                <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full bg-surface/90 backdrop-blur-md text-cetiya-blue border border-border-subtle shadow-xs">
                  <ZoomIn className="w-4 h-4 text-aryavamsa-gold-dark" />
                </div>
              </div>

              {/* Clean Light Caption */}
              <div className="pt-3 pb-1 px-1.5 flex flex-col justify-between flex-1 space-y-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-buddha-bronze/70 px-2 py-0.5 rounded-md bg-surface-muted inline-block w-fit">
                  {item.category}
                </span>
                <h3 className="font-serif text-sm font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-2 leading-snug">
                  {item.title}
                </h3>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Lightbox Modal (Clean Luminous Dialog) */}
      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
          onClick={() => setActiveImage(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-surface rounded-3xl overflow-hidden border border-aryavamsa-gold/40 shadow-2xl p-3 sm:p-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setActiveImage(null)}
              className="absolute top-5 right-5 z-20 p-2 rounded-full bg-surface/90 text-foreground hover:text-cetiya-blue hover:bg-surface border border-border-subtle shadow-sm transition-all cursor-pointer"
              aria-label="Tutup pratinjau"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image */}
            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-surface-muted border border-border-subtle">
              <Image
                src={activeImage.image}
                alt={activeImage.title}
                fill
                className="object-cover"
                sizes="100vw"
              />
            </div>

            {/* Caption Panel */}
            <div className="p-4 sm:p-5 bg-surface font-sans">
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-aryavamsa-gold-pale text-buddha-bronze border border-aryavamsa-gold/30 mb-2">
                {activeImage.category}
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-cetiya-blue-dark">
                {activeImage.title}
              </h3>
              {activeImage.description && (
                <p className="text-xs sm:text-sm text-foreground/80 mt-1 leading-relaxed">
                  {activeImage.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
