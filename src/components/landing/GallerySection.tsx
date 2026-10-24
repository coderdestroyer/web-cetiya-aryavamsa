'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Images, ZoomIn, X } from 'lucide-react'

interface GalleryItem {
  id: string
  title: string
  category: string
  image: string
}

const galleryItems: GalleryItem[] = [
  {
    id: '1',
    title: 'Dhammasala Utama & Altar Buddha Sakyamuni',
    category: 'Ruang Suci',
    image: '/images/cetiya_hero.jpg',
  },
  {
    id: '2',
    title: 'Puja Bakti Bersama & Pelafalan Paritta',
    category: 'Kegiatan Kebaktian',
    image: '/images/kegiatan_puja_bakti.jpg',
  },
  {
    id: '3',
    title: 'Pelita & Persembahan Teratai di Altar',
    category: 'Spiritualitas',
    image: '/images/dana_paramita.jpg',
  },
  {
    id: '4',
    title: 'Sekolah Minggu Buddhis: Kelas Nilai Luhur & Budi Pekerti',
    category: 'Pendidikan Anak',
    image: '/images/sekolah_minggu.jpg',
  },
]

export function GallerySection() {
  const [activeImage, setActiveImage] = useState<GalleryItem | null>(null)

  return (
    <section id="galeri" className="py-16 md:py-24 border-t border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50/50 dark:bg-zinc-950/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold tracking-wide uppercase border border-amber-500/20">
              <Images className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              Dokumentasi Visual
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Galeri Cetiya Aryavamsa
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              Momen kebersamaan, kebajikan, dan keteduhan aktivitas umat dalam melangkah di jalan Dhamma.
            </p>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveImage(item)}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
              
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full bg-white/20 backdrop-blur-md text-white">
                <ZoomIn className="w-4 h-4" />
              </div>

              <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-300 block mb-1">
                  {item.category}
                </span>
                <p className="text-xs sm:text-sm font-medium line-clamp-2 leading-snug">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Lightbox Modal */}
      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in"
          onClick={() => setActiveImage(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActiveImage(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              aria-label="Tutup preview"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={activeImage.image}
                alt={activeImage.title}
                fill
                className="object-cover"
                sizes="100vw"
              />
            </div>
            <div className="p-4 sm:p-5 text-white bg-zinc-950">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wide">
                {activeImage.category}
              </span>
              <h3 className="text-base sm:text-lg font-semibold mt-0.5">
                {activeImage.title}
              </h3>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
