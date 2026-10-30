'use client'

import { useState, useTransition, useMemo } from 'react'
import type { Database } from '@/types/database'
import type { EnrichedGalleryRow } from '@/lib/content/actions'
import { deleteGalleryAction } from '@/lib/content/actions'
import { GalleryModal } from './GalleryModal'
import { GalleryPhotosModal } from './GalleryPhotosModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import Image from 'next/image'
import {
  Image as ImageIcon,
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  AlertCircle,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react'

type EventRow = Database['public']['Tables']['events']['Row']
type GalleryImageRow = Database['public']['Tables']['gallery_images']['Row']

interface GalleriesManagerProps {
  initialGalleries: EnrichedGalleryRow[]
  eventsList: EventRow[]
}

const ITEMS_PER_PAGE = 12

export function GalleriesManager({
  initialGalleries,
  eventsList,
}: GalleriesManagerProps) {
  const [galleries, setGalleries] = useState<EnrichedGalleryRow[]>(initialGalleries)
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Status alerts
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Modals state
  const [isAlbumModalOpen, setIsAlbumModalOpen] = useState(false)
  const [editingGallery, setEditingGallery] = useState<EnrichedGalleryRow | null>(null)
  const [photosGallery, setPhotosGallery] = useState<EnrichedGalleryRow | null>(null)
  const [deletingGallery, setDeletingGallery] = useState<EnrichedGalleryRow | null>(null)

  const [isPending, startTransition] = useTransition()

  // Summary statistics
  const stats = useMemo(() => {
    const totalPhotos = galleries.reduce((acc, g) => acc + (g.images_count || 0), 0)
    return {
      totalAlbums: galleries.length,
      totalPhotos,
    }
  }, [galleries])

  // Filtered galleries
  const filteredGalleries = useMemo(() => {
    return galleries.filter((g) => {
      const q = search.toLowerCase().trim()
      return (
        !q ||
        g.title.toLowerCase().includes(q) ||
        (g.description && g.description.toLowerCase().includes(q))
      )
    })
  }, [galleries, search])

  // Pagination (12 albums per page)
  const totalPages = Math.max(1, Math.ceil(filteredGalleries.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedGalleries = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredGalleries.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredGalleries, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  // Handle Album Saved (Create / Edit)
  const handleGallerySaved = (saved: any) => {
    setGalleries((prev) => {
      const idx = prev.findIndex((g) => g.id === saved.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], ...saved }
        return next
      }
      return [{ ...saved, images_count: 0, preview_images: [] }, ...prev]
    })
    setStatusMessage({
      type: 'success',
      text: `Album "${saved.title}" berhasil disimpan.`,
    })
  }

  // Handle Photos Updated in an Album
  const handleImagesUpdated = (galleryId: string, updatedImages: GalleryImageRow[]) => {
    setGalleries((prev) =>
      prev.map((g) =>
        g.id === galleryId
          ? {
              ...g,
              images_count: updatedImages.length,
              preview_images: updatedImages,
            }
          : g
      )
    )
  }

  // Handle Delete Album
  const handleConfirmDelete = () => {
    if (!deletingGallery) return

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await deleteGalleryAction(deletingGallery.id)
        if (res.success) {
          setGalleries((prev) => prev.filter((g) => g.id !== deletingGallery.id))
          setStatusMessage({ type: 'success', text: res.message })
          setDeletingGallery(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal menghapus album.',
        })
      }
    })
  }

  return (
    <div className="space-y-6 font-sans">
      {/* ============================================================================== */}
      {/* Page Header with Top-Right Action Button */}
      {/* ============================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold tracking-wide uppercase border border-border-subtle">
            <ImageIcon className="w-3.5 h-3.5 text-zinc-500" />
            Manajemen Konten
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Kelola Galeri & Dokumentasi Kegiatan
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Dokumentasikan foto-foto puja bakti, perayaan hari besar, dan kegiatan sosial Cetiya Aryavamsa.
          </p>
        </div>

        {/* Top-Right "Tambah Album Galeri" Button */}
        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setEditingGallery(null)
              setIsAlbumModalOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md border border-cetiya-blue-light/30 transition-all cursor-pointer group"
          >
            <Plus className="w-4 h-4 text-aryavamsa-gold-light group-hover:scale-110 transition-transform" />
            <span>Tambah Album Galeri</span>
          </button>
        </div>
      </div>

      {/* Alert Notification */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 animate-in fade-in shadow-xs ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusMessage.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-semibold leading-relaxed">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs opacity-60 hover:opacity-100 p-1 rounded-lg hover:bg-black/5 cursor-pointer shrink-0"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-zinc-400 font-medium block">Total Album Dokumentasi</span>
          <span className="font-serif text-2xl font-bold text-cetiya-blue-dark block">
            {stats.totalAlbums}
          </span>
          <span className="text-[11px] text-zinc-500">Tersusun dalam kategori kegiatan</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-buddha-bronze font-medium block">Total Foto Tersimpan</span>
          <span className="font-serif text-2xl font-bold text-buddha-bronze block">
            {stats.totalPhotos}
          </span>
          <span className="text-[11px] text-zinc-500">Foto dokumentasi aktif di Supabase Storage</span>
        </div>
      </div>

      {/* Controls Bar: Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-2xl border border-border-subtle shadow-xs">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="w-4 h-4 text-aryavamsa-gold-dark absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama album atau deskripsi dokumentasi..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
          />
          {search && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-foreground cursor-pointer p-1"
              aria-label="Hapus kata kunci pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {search && (
          <button
            type="button"
            onClick={() => {
              setSearch('')
              setCurrentPage(1)
            }}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs text-zinc-500 hover:text-rose-600 rounded-xl hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer shrink-0"
            title="Reset Filter"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Pencarian</span>
          </button>
        )}
      </div>

      {/* Albums Grid View */}
      {paginatedGalleries.length === 0 ? (
        <div className="py-16 text-center text-zinc-400 bg-surface rounded-2xl border border-border-subtle">
          <ImageIcon className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-foreground/70">
            Tidak ditemukan album galeri yang sesuai.
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            Klik tombol &quot;Tambah Album Galeri&quot; untuk membuat album dokumentasi baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedGalleries.map((album) => {
            const coverPhoto = album.preview_images?.[0]?.image_url
            const eventDateFormatted = album.event_date
              ? new Date(album.event_date).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : null

            return (
              <div
                key={album.id}
                className="rounded-2xl border border-border-subtle bg-surface overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
              >
                {/* Album Cover Thumbnail */}
                <div className="relative w-full h-44 bg-surface-muted overflow-hidden">
                  {coverPhoto ? (
                    <Image
                      src={coverPhoto}
                      alt={album.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 gap-1.5">
                      <ImageIcon className="w-8 h-8 opacity-40" />
                      <span className="text-[11px]">Belum ada foto</span>
                    </div>
                  )}

                  {/* Photo count badge */}
                  <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-xs text-white text-[10px] font-semibold flex items-center gap-1.5 shadow-sm">
                    <Layers className="w-3 h-3 text-aryavamsa-gold-light" />
                    <span>{album.images_count || 0} Foto</span>
                  </div>
                </div>

                {/* Album Details */}
                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-sm text-cetiya-blue-dark line-clamp-1">
                      {album.title}
                    </h3>
                    {album.description && (
                      <p className="text-[11px] text-zinc-500 line-clamp-2 leading-relaxed">
                        {album.description}
                      </p>
                    )}
                  </div>

                  {eventDateFormatted && (
                    <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] pt-1 border-t border-border-subtle/60">
                      <Calendar className="w-3 h-3 text-aryavamsa-gold-dark" />
                      <span>{eventDateFormatted}</span>
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="pt-2 flex items-center justify-between gap-2 border-t border-border-subtle">
                    {/* Kelola Foto Button */}
                    <button
                      type="button"
                      onClick={() => setPhotosGallery(album)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-muted hover:bg-surface border border-border-subtle text-cetiya-blue hover:text-cetiya-blue-light text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Kelola Foto ({album.images_count || 0})</span>
                    </button>

                    {/* Edit Album */}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGallery(album)
                        setIsAlbumModalOpen(true)
                      }}
                      className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                      title="Edit Judul & Info Album"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {/* Delete Album */}
                    <button
                      type="button"
                      onClick={() => setDeletingGallery(album)}
                      className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer shadow-2xs"
                      title="Hapus Album"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination Bar */}
      <div className="p-3.5 sm:p-4 rounded-2xl border border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
        <div className="text-xs text-foreground/70 text-center sm:text-left">
          {filteredGalleries.length === 0 ? (
            <span>0 album galeri</span>
          ) : (
            <span>
              <strong className="text-foreground font-semibold">
                {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredGalleries.length)}
              </strong>{' '}
              dari{' '}
              <strong className="text-foreground font-semibold">{filteredGalleries.length}</strong>{' '}
              album galeri
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safeCurrentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg border border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs"
            title="Halaman Sebelumnya"
            aria-label="Halaman Sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1 max-w-[200px] sm:max-w-none overflow-x-auto py-0.5">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`w-8 h-8 sm:w-7 sm:h-7 rounded-lg text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                  pageNum === safeCurrentPage
                    ? 'bg-cetiya-blue text-white shadow-xs'
                    : 'text-foreground/70 hover:bg-surface-muted'
                }`}
                aria-label={`Halaman ${pageNum}`}
              >
                {pageNum}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={safeCurrentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg border border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs"
            title="Halaman Selanjutnya"
            aria-label="Halaman Selanjutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Album Form Modal */}
      <GalleryModal
        isOpen={isAlbumModalOpen}
        gallery={editingGallery}
        eventsList={eventsList}
        onClose={() => {
          setIsAlbumModalOpen(false)
          setEditingGallery(null)
        }}
        onSuccess={handleGallerySaved}
        onError={(errMsg) => setStatusMessage({ type: 'error', text: errMsg })}
      />

      {/* Photos Manager Modal */}
      {photosGallery && (
        <GalleryPhotosModal
          isOpen={Boolean(photosGallery)}
          gallery={photosGallery}
          initialImages={photosGallery.preview_images || []}
          onClose={() => setPhotosGallery(null)}
          onImagesUpdated={handleImagesUpdated}
          onError={(errMsg) => setStatusMessage({ type: 'error', text: errMsg })}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingGallery && (
        <ConfirmModal
          isOpen={Boolean(deletingGallery)}
          onClose={() => setDeletingGallery(null)}
          onConfirm={handleConfirmDelete}
          isLoading={isPending}
          variant="danger"
          title="Hapus Album Galeri?"
          message={
            <span>
              Apakah Anda yakin ingin menghapus album{' '}
              <strong>&quot;{deletingGallery.title}&quot;</strong> beserta seluruh foto di dalamnya?
            </span>
          }
          confirmText="Ya, Hapus Album"
        />
      )}
    </div>
  )
}
