'use client'

import { useState } from 'react'
import Image from 'next/image'
import {
  Layers,
  ZoomIn,
  X,
  Calendar,
} from 'lucide-react'
import type { PublicGalleryItem, PublicGalleryImageItem } from '@/lib/public/actions'

interface GalleryGridProps {
  galleries: PublicGalleryItem[]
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

export function GalleryGrid({ galleries }: GalleryGridProps) {
  const [activeAlbum, setActiveAlbum] = useState<PublicGalleryItem | null>(null)
  const [activePhoto, setActivePhoto] = useState<PublicGalleryImageItem | null>(null)

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {galleries.map((album) => (
          <div
            key={album.id}
            onClick={() => setActiveAlbum(album)}
            className="group flex flex-col rounded-2xl overflow-hidden border border-border-subtle bg-surface p-3 shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300 cursor-pointer"
          >
            {/* Preview Image */}
            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-surface-muted">
              <Image
                src={album.preview_image}
                alt={album.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md text-foreground text-xs font-semibold border border-border-subtle shadow-xs">
                <Layers className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                <span>{album.images_count} Foto</span>
              </div>
            </div>

            {/* Album Info */}
            <div className="pt-4 pb-2 px-1 space-y-2 flex-1 flex flex-col justify-between">
              <div className="space-y-1.5">
                {album.event_date && (
                  <div className="flex items-center gap-1 text-[11px] text-foreground/60">
                    <Calendar className="w-3 h-3 text-aryavamsa-gold-dark" />
                    <span>{formatDate(album.event_date)}</span>
                  </div>
                )}
                <h3 className="font-serif text-base font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark transition-colors line-clamp-2">
                  {album.title}
                </h3>
                {album.description && (
                  <p className="text-xs text-foreground/70 line-clamp-2 leading-relaxed">
                    {album.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-semibold text-cetiya-blue">
                <span>Buka Album Foto</span>
                <ZoomIn className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Album Detail Modal / Lightbox */}
      {activeAlbum && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
          onClick={() => {
            setActiveAlbum(null)
            setActivePhoto(null)
          }}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] flex flex-col bg-surface rounded-3xl overflow-hidden border border-aryavamsa-gold/40 shadow-2xl p-4 sm:p-6 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-border-subtle">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze border border-aryavamsa-gold/30">
                  {activeAlbum.images_count} Dokumentasi Foto
                </span>
                <h3 className="font-serif text-xl font-bold text-cetiya-blue-dark mt-1">
                  {activeAlbum.title}
                </h3>
                {activeAlbum.description && (
                  <p className="text-xs text-foreground/75 mt-0.5">
                    {activeAlbum.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setActiveAlbum(null)
                  setActivePhoto(null)
                }}
                className="p-2 rounded-full hover:bg-surface-muted text-foreground/70 hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Photos Grid inside Album */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {activePhoto ? (
                <div className="space-y-3">
                  <button
                    onClick={() => setActivePhoto(null)}
                    className="text-xs font-semibold text-cetiya-blue hover:underline"
                  >
                    &larr; Kembali ke daftar foto album
                  </button>
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-950 border border-border-subtle">
                    <Image
                      src={activePhoto.image_url}
                      alt={activePhoto.caption || activeAlbum.title}
                      fill
                      className="object-contain"
                    />
                  </div>
                  {activePhoto.caption && (
                    <p className="text-xs sm:text-sm text-foreground/80 italic text-center">
                      {activePhoto.caption}
                    </p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {activeAlbum.images.map((img) => (
                    <div
                      key={img.id}
                      onClick={() => setActivePhoto(img)}
                      className="relative aspect-square rounded-xl overflow-hidden bg-surface-muted border border-border-subtle cursor-pointer group"
                    >
                      <Image
                        src={img.image_url}
                        alt={img.caption || activeAlbum.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ZoomIn className="w-5 h-5 text-white" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
