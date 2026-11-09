'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Images,
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Calendar,
  Layers,
  Pause,
  Play,
} from 'lucide-react'
import type { PublicGalleryItem, PublicGalleryImageItem } from '@/lib/public/actions'

interface GallerySectionProps {
  galleries?: PublicGalleryItem[]
}

function formatDate(dateStr?: string | null) {
  if (!dateStr) return null
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

/**
 * GalleryCardWithSlider
 * Individual activity album card equipped with inline photo navigation (prev/next buttons + dots)
 * so users can slide through all photos of the activity right on the landing page.
 */
function GalleryCardWithSlider({
  item,
  onOpenModal,
}: {
  item: PublicGalleryItem
  onOpenModal: (album: PublicGalleryItem, photoIndex: number) => void
}) {
  // Resolve image list: prioritize item.images; fallback to item.preview_image
  const photos: Array<{ image_url: string; caption?: string | null }> =
    item.images && item.images.length > 0
      ? item.images
      : [{ image_url: item.preview_image, caption: item.title }]

  const [currentIdx, setCurrentIdx] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const totalPhotos = photos.length

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIdx((prev) => (prev - 1 + totalPhotos) % totalPhotos)
  }

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIdx((prev) => (prev + 1) % totalPhotos)
  }

  const currentPhoto = photos[currentIdx] || photos[0]

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onOpenModal(item, currentIdx)}
      className="group flex flex-col rounded-2xl overflow-hidden border border-border-subtle bg-surface p-3 shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300 cursor-pointer font-sans"
    >
      {/* Photo Frame with Inline Slider */}
      <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-surface-muted select-none">
        <Image
          src={currentPhoto.image_url}
          alt={currentPhoto.caption || item.title}
          fill
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-103"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />

        {/* Floating Photo Counter Badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface/90 backdrop-blur-md text-foreground text-[11px] font-semibold border border-border-subtle shadow-xs z-10">
          <Layers className="w-3 h-3 text-aryavamsa-gold-dark" />
          <span>
            {currentIdx + 1}/{totalPhotos}
          </span>
        </div>

        {/* Floating Zoom Indicator */}
        <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full bg-surface/90 backdrop-blur-md text-cetiya-blue border border-border-subtle shadow-xs z-10">
          <ZoomIn className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
        </div>

        {/* Inline Navigation Buttons (Visible when album has > 1 photo) */}
        {totalPhotos > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto sebelumnya"
              className={`absolute left-2 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-surface/90 hover:bg-surface text-foreground hover:text-cetiya-blue shadow-md border border-border-subtle transition-all cursor-pointer ${
                isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90 sm:opacity-0'
              }`}
            >
              <ChevronLeft className="w-4 h-4 text-aryavamsa-gold-dark" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Foto selanjutnya"
              className={`absolute right-2 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-surface/90 hover:bg-surface text-foreground hover:text-cetiya-blue shadow-md border border-border-subtle transition-all cursor-pointer ${
                isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90 sm:opacity-0'
              }`}
            >
              <ChevronRight className="w-4 h-4 text-aryavamsa-gold-dark" />
            </button>

            {/* Pagination Dots at Bottom of Image */}
            <div className="absolute bottom-2 left-0 right-0 z-10 flex items-center justify-center gap-1.5 px-3 py-1 bg-gradient-to-t from-black/50 to-transparent">
              {photos.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setCurrentIdx(dotIdx)
                  }}
                  aria-label={`Lihat foto ${dotIdx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    dotIdx === currentIdx
                      ? 'w-4 bg-aryavamsa-gold-light'
                      : 'w-1.5 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Album Caption & Metadata */}
      <div className="pt-3 pb-1 px-1 flex flex-col justify-between flex-1 space-y-1.5">
        {item.event_date && (
          <div className="flex items-center gap-1 text-[11px] text-foreground/60">
            <Calendar className="w-3 h-3 text-aryavamsa-gold-dark" />
            <span>{formatDate(item.event_date)}</span>
          </div>
        )}
        <h3 className="font-serif text-sm font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-2 leading-snug">
          {item.title}
        </h3>
        {currentPhoto.caption && currentPhoto.caption !== item.title ? (
          <p className="text-[11px] text-foreground/70 line-clamp-1 italic">
            &ldquo;{currentPhoto.caption}&rdquo;
          </p>
        ) : item.description ? (
          <p className="text-[11px] text-foreground/70 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function GallerySection({ galleries = [] }: GallerySectionProps) {
  // Limit to maximum 6 albums for optimal landing page performance and carousel balance
  const items = galleries.slice(0, 6)

  // Lightbox Modal state
  const [modalState, setModalState] = useState<{
    album: PublicGalleryItem
    photoIndex: number
  } | null>(null)

  // Carousel slider state for albums strip
  const sliderRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const [isAutoPlay, setIsAutoPlay] = useState(true)

  // Check scroll capability
  const updateScrollButtons = useCallback(() => {
    const el = sliderRef.current
    if (!el) return
    const { scrollLeft, scrollWidth, clientWidth } = el
    setCanScrollLeft(scrollLeft > 5)
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5)
  }, [])

  useEffect(() => {
    updateScrollButtons()
    const el = sliderRef.current
    if (!el) return
    el.addEventListener('scroll', updateScrollButtons, { passive: true })
    window.addEventListener('resize', updateScrollButtons)
    return () => {
      el.removeEventListener('scroll', updateScrollButtons)
      window.removeEventListener('resize', updateScrollButtons)
    }
  }, [items, updateScrollButtons])

  // Scroll controls
  const handleScrollLeft = () => {
    if (!sliderRef.current) return
    sliderRef.current.scrollBy({ left: -340, behavior: 'smooth' })
  }

  const handleScrollRight = () => {
    if (!sliderRef.current) return
    const el = sliderRef.current
    // If reached end, loop back smoothly
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
      el.scrollTo({ left: 0, behavior: 'smooth' })
    } else {
      el.scrollBy({ left: 340, behavior: 'smooth' })
    }
  }

  // Auto sliding carousel interval
  useEffect(() => {
    if (!isAutoPlay || items.length <= 1) return

    const interval = setInterval(() => {
      handleScrollRight()
    }, 4500)

    return () => clearInterval(interval)
  }, [isAutoPlay, items.length])

  // Lightbox keyboard navigation
  useEffect(() => {
    if (!modalState) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalState(null)
      } else if (e.key === 'ArrowLeft') {
        setModalState((prev) => {
          if (!prev) return null
          const photos = prev.album.images?.length ? prev.album.images : [{ image_url: prev.album.preview_image }]
          const newIdx = (prev.photoIndex - 1 + photos.length) % photos.length
          return { ...prev, photoIndex: newIdx }
        })
      } else if (e.key === 'ArrowRight') {
        setModalState((prev) => {
          if (!prev) return null
          const photos = prev.album.images?.length ? prev.album.images : [{ image_url: prev.album.preview_image }]
          const newIdx = (prev.photoIndex + 1) % photos.length
          return { ...prev, photoIndex: newIdx }
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [modalState])

  return (
    <section id="galeri" className="py-16 md:py-24 border-t border-border-subtle bg-surface-muted/40 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-10 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
              <Images className="w-3.5 h-3.5 text-aryavamsa-gold" />
              Dokumentasi &amp; Kenangan
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Galeri Kebajikan &amp; Suasana Cetiya
            </h2>
            <p className="text-sm sm:text-base text-foreground/80">
              Potret keteduhan, kebersamaan umat, serta keheningan latihan spiritual di Cetiya Aryavamsa. Geser secara horizontal untuk menjelajahi seluruh dokumentasi kegiatan.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Auto-play toggle button */}
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => setIsAutoPlay(!isAutoPlay)}
                title={isAutoPlay ? 'Jeda pergeseran otomatis' : 'Mulai pergeseran otomatis'}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-semibold text-foreground/75 transition-colors cursor-pointer"
              >
                {isAutoPlay ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    <span>Auto-Slide Aktif</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    <span>Auto-Slide Dijeda</span>
                  </>
                )}
              </button>
            )}

            {/* Slider navigation arrows */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleScrollLeft}
                disabled={!canScrollLeft}
                aria-label="Geser galeri ke kiri"
                className="p-2.5 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed text-foreground hover:text-cetiya-blue shadow-2xs transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-aryavamsa-gold-dark" />
              </button>
              <button
                type="button"
                onClick={handleScrollRight}
                disabled={!canScrollRight}
                aria-label="Geser galeri ke kanan"
                className="p-2.5 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed text-foreground hover:text-cetiya-blue shadow-2xs transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-aryavamsa-gold-dark" />
              </button>
            </div>

            <Link
              href="/galeri"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white bg-cetiya-blue hover:bg-cetiya-blue-light py-2 px-3.5 rounded-xl shadow-xs transition-colors group"
            >
              <span>Semua Galeri</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Horizontal Scrollable Slider Container */}
        <div
          ref={sliderRef}
          onMouseEnter={() => setIsAutoPlay(false)}
          onMouseLeave={() => setIsAutoPlay(true)}
          className="flex gap-5 sm:gap-6 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-aryavamsa-gold/30 hover:scrollbar-thumb-aryavamsa-gold/50 scroll-smooth -mx-4 px-4 sm:mx-0 sm:px-0"
          style={{ scrollbarWidth: 'thin' }}
        >
          {items.map((item) => (
            <div
              key={item.id}
              className="snap-start shrink-0 w-[280px] sm:w-[320px] md:w-[340px]"
            >
              <GalleryCardWithSlider
                item={item}
                onOpenModal={(album, idx) => setModalState({ album, photoIndex: idx })}
              />
            </div>
          ))}
        </div>

        {/* Mobile Swipe Hint */}
        <div className="flex sm:hidden items-center justify-center gap-1 text-[11px] text-foreground/50 pt-3">
          <span>&larr; Geser ke samping untuk melihat aktivitas lainnya &rarr;</span>
        </div>
      </div>

      {/* Lightbox Modal with Full Photo Navigation */}
      {modalState && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in"
          onClick={() => setModalState(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-surface rounded-3xl overflow-hidden border border-aryavamsa-gold/40 shadow-2xl p-4 sm:p-6 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-border-subtle">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze border border-aryavamsa-gold/30">
                    Foto {modalState.photoIndex + 1} dari{' '}
                    {modalState.album.images?.length || 1}
                  </span>
                  {modalState.album.event_date && (
                    <span className="text-xs text-foreground/60">
                      {formatDate(modalState.album.event_date)}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-cetiya-blue-dark mt-1">
                  {modalState.album.title}
                </h3>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="p-2 rounded-full bg-surface-muted hover:bg-surface text-foreground/70 hover:text-foreground border border-border-subtle shadow-xs transition-colors cursor-pointer"
                aria-label="Tutup pratinjau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Main Photo with Navigation Arrows */}
            {(() => {
              const albumPhotos: Array<{ image_url: string; caption?: string | null }> =
                modalState.album.images && modalState.album.images.length > 0
                  ? modalState.album.images
                  : [{ image_url: modalState.album.preview_image, caption: modalState.album.title }]
              const currentPhoto = albumPhotos[modalState.photoIndex] || albumPhotos[0]
              const totalAlbumPhotos = albumPhotos.length

              return (
                <div className="space-y-4 pt-4">
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-950 border border-border-subtle group">
                    <Image
                      src={currentPhoto.image_url}
                      alt={currentPhoto.caption || modalState.album.title}
                      fill
                      className="object-contain"
                      sizes="(max-width: 1024px) 100vw, 900px"
                      priority
                    />

                    {/* Prev / Next in Modal */}
                    {totalAlbumPhotos > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setModalState((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    photoIndex:
                                      (prev.photoIndex - 1 + totalAlbumPhotos) %
                                      totalAlbumPhotos,
                                  }
                                : null
                            )
                          }
                          aria-label="Foto sebelumnya"
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white shadow-lg border border-white/20 transition-all cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setModalState((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    photoIndex:
                                      (prev.photoIndex + 1) % totalAlbumPhotos,
                                  }
                                : null
                            )
                          }
                          aria-label="Foto selanjutnya"
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white shadow-lg border border-white/20 transition-all cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Caption & Description */}
                  <div className="space-y-1 px-1">
                    {currentPhoto.caption && (
                      <p className="text-sm font-semibold text-foreground">
                        {currentPhoto.caption}
                      </p>
                    )}
                    {modalState.album.description && (
                      <p className="text-xs text-foreground/75 leading-relaxed">
                        {modalState.album.description}
                      </p>
                    )}
                  </div>

                  {/* Thumbnail Row inside Modal */}
                  {totalAlbumPhotos > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1 pt-2 border-t border-border-subtle">
                      {albumPhotos.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setModalState((prev) => (prev ? { ...prev, photoIndex: idx } : null))
                          }
                          className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                            idx === modalState.photoIndex
                              ? 'border-aryavamsa-gold scale-105 shadow-sm'
                              : 'border-transparent opacity-60 hover:opacity-100'
                          }`}
                        >
                          <Image
                            src={p.image_url}
                            alt=""
                            fill
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        </div>
      )}
    </section>
  )
}
