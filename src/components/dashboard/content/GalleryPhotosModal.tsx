'use client'

import { useState, useRef, useTransition } from 'react'
import type { Database } from '@/types/database'
import {
  uploadGalleryImageAction,
  deleteGalleryImageAction,
} from '@/lib/content/actions'
import { Modal } from '@/components/ui/Modal'
import Image from 'next/image'
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Plus,
  X,
  Sparkles,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

type GalleryImageRow = Database['public']['Tables']['gallery_images']['Row']

interface GalleryPhotosModalProps {
  isOpen: boolean
  gallery: {
    id: string
    title: string
    description?: string | null
  } | null
  initialImages: GalleryImageRow[]
  onClose: () => void
  onImagesUpdated: (galleryId: string, updatedImages: GalleryImageRow[]) => void
  onError?: (msg: string) => void
}

export function GalleryPhotosModal({
  isOpen,
  gallery,
  initialImages,
  onClose,
  onImagesUpdated,
  onError,
}: GalleryPhotosModalProps) {
  const [images, setImages] = useState<GalleryImageRow[]>(initialImages)
  const [caption, setCaption] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isUploading, startUploadTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        onError?.('Pilih file gambar berformat JPG, PNG, atau WebP.')
        return
      }
      if (file.size > 8 * 1024 * 1024) {
        onError?.('Ukuran file foto maksimal 8MB.')
        return
      }
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleUploadPhoto = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!gallery || !selectedFile) return

    startUploadTransition(async () => {
      try {
        const formData = new FormData()
        formData.append('image', selectedFile)
        if (caption) formData.append('caption', caption)

        const res = await uploadGalleryImageAction(gallery.id, formData)
        if (res.success && res.image) {
          const nextImages = [res.image, ...images]
          setImages(nextImages)
          onImagesUpdated(gallery.id, nextImages)
          setSelectedFile(null)
          setPreviewUrl(null)
          setCaption('')
          if (fileInputRef.current) fileInputRef.current.value = ''
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Gagal mengunggah foto.')
      }
    })
  }

  const handleDeletePhoto = (imageId: string) => {
    if (!gallery) return
    setDeletingId(imageId)

    startUploadTransition(async () => {
      try {
        const res = await deleteGalleryImageAction(imageId)
        if (res.success) {
          const nextImages = images.filter((img) => img.id !== imageId)
          setImages(nextImages)
          onImagesUpdated(gallery.id, nextImages)
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Gagal menghapus foto.')
      } finally {
        setDeletingId(null)
      }
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isUploading && onClose()}
      title={gallery ? `Foto Album: ${gallery.title}` : 'Kelola Foto Galeri'}
      description="Unggah dan kelola koleksi foto dokumentasi dalam album ini."
      icon={
        <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-buddha-bronze border border-aryavamsa-gold/30">
          <ImageIcon className="w-4 h-4 text-aryavamsa-gold-dark" />
        </div>
      }
      showCloseButton={!isUploading}
      maxWidth="lg"
    >
      <div className="space-y-6 font-sans text-xs">
        {/* Upload Form Box */}
        <form
          onSubmit={handleUploadPhoto}
          className="p-4 rounded-2xl bg-surface-muted/50 border border-border-subtle space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-xs text-buddha-bronze">
              Unggah Foto Baru ke Album
            </span>
            <span className="text-[11px] text-zinc-400">
              Format: JPG, PNG, WebP (Maks 8MB)
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {previewUrl ? (
              <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-border-subtle bg-surface shrink-0">
                <Image
                  src={previewUrl}
                  alt="Preview"
                  fill
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null)
                    setPreviewUrl(null)
                  }}
                  className="absolute top-1 right-1 p-0.5 rounded bg-black/60 text-white hover:bg-rose-500"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-border-subtle hover:border-aryavamsa-gold bg-surface hover:bg-aryavamsa-gold-pale/20 text-xs font-medium text-foreground transition-all cursor-pointer shrink-0"
              >
                <Upload className="w-4 h-4 text-aryavamsa-gold-dark" />
                <span>Pilih Foto</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <input
              type="text"
              placeholder="Keterangan foto / caption singkat (opsional)..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="flex-1 w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold"
            />

            <button
              type="submit"
              disabled={!selectedFile || isUploading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition-all cursor-pointer border border-cetiya-blue-light/30 shrink-0"
            >
              {isUploading ? (
                <CetiyaSpinner size="xs" variant="white" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              <span>Unggah</span>
            </button>
          </div>
        </form>

        {/* Photos Grid Display */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>
              Koleksi Foto: <strong>{images.length}</strong> foto
            </span>
          </div>

          {images.length === 0 ? (
            <div className="py-12 text-center text-zinc-400 bg-surface-muted/20 rounded-2xl border border-dashed border-border-subtle">
              <ImageIcon className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/70">
                Belum ada foto dalam album ini.
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Gunakan form di atas untuk mengunggah dokumentasi perdana.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-96 overflow-y-auto p-1">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="group relative rounded-xl overflow-hidden border border-border-subtle bg-surface shadow-2xs aspect-square"
                >
                  <Image
                    src={img.image_url}
                    alt={img.caption || 'Foto Galeri'}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Caption Gradient overlay */}
                  {img.caption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 text-white text-[10px] truncate">
                      {img.caption}
                    </div>
                  )}

                  {/* Delete button on hover */}
                  <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      disabled={deletingId === img.id}
                      onClick={() => handleDeletePhoto(img.id)}
                      className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-xs cursor-pointer transition-colors"
                      title="Hapus Foto"
                    >
                      {deletingId === img.id ? (
                        <CetiyaSpinner size="xs" variant="white" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-end border-t border-border-subtle">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-surface border border-border-subtle hover:bg-surface-muted text-foreground text-xs font-semibold cursor-pointer transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  )
}
