'use client'

import { useState, useEffect, useTransition } from 'react'
import type { Database } from '@/types/database'
import { saveGalleryAction } from '@/lib/content/actions'
import { Modal } from '@/components/ui/Modal'
import {
  Image as ImageIcon,
  Calendar,
  FileText,
  CalendarDays,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

type GalleryRow = Database['public']['Tables']['galleries']['Row']
type EventRow = Database['public']['Tables']['events']['Row']

interface GalleryModalProps {
  isOpen: boolean
  gallery: GalleryRow | null
  eventsList: EventRow[]
  onClose: () => void
  onSuccess: (saved: GalleryRow) => void
  onError?: (msg: string) => void
}

export function GalleryModal({
  isOpen,
  gallery,
  eventsList,
  onClose,
  onSuccess,
  onError,
}: GalleryModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [eventId, setEventId] = useState('')
  const [eventDate, setEventDate] = useState('')

  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (gallery) {
      setTitle(gallery.title)
      setDescription(gallery.description || '')
      setEventId(gallery.event_id || '')
      setEventDate(gallery.event_date || '')
    } else {
      setTitle('')
      setDescription('')
      setEventId('')
      setEventDate(new Date().toISOString().slice(0, 10))
    }
  }, [gallery, isOpen])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    startTransition(async () => {
      try {
        const formData = new FormData()
        if (gallery?.id) formData.append('id', gallery.id)
        formData.append('title', title)
        formData.append('description', description)
        if (eventId) formData.append('event_id', eventId)
        if (eventDate) formData.append('event_date', eventDate)

        const res = await saveGalleryAction(formData)
        if (res.success && res.gallery) {
          onSuccess(res.gallery)
          onClose()
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Gagal menyimpan album galeri.')
      }
    })
  }

  const isEditing = Boolean(gallery)

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title={isEditing ? 'Ubah Informasi Album Galeri' : 'Buat Album Galeri Baru'}
      description={
        isEditing
          ? `Perbarui informasi untuk album "${gallery?.title}".`
          : 'Buat album dokumentasi untuk menyimpan koleksi foto kegiatan dan acara Cetiya.'
      }
      icon={
        <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-buddha-bronze border border-aryavamsa-gold/30">
          <ImageIcon className="w-4 h-4 text-aryavamsa-gold-dark" />
        </div>
      }
      showCloseButton={!isPending}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
        {/* Judul Album */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Judul Album Dokumentasi <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Dokumentasi Puja Bakti Waisak 2568 BE"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
          />
        </div>

        {/* Tanggal Pelaksanaan & Kegiatan Terkait */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-buddha-bronze">
              Tanggal Kegiatan
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-buddha-bronze">
              Tautkan ke Jadwal Kegiatan
            </label>
            <div className="relative">
              <CalendarDays className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-border-subtle bg-surface text-xs text-foreground font-semibold focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold cursor-pointer"
              >
                <option value="">-- Tanpa Tautan Kegiatan --</option>
                {eventsList.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Deskripsi Album */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Deskripsi Album <span className="text-zinc-400 font-normal">(Opsional)</span>
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3 pointer-events-none" />
            <textarea
              rows={3}
              placeholder="Ceritakan momen penting atau catatan dokumentasi dari kegiatan ini..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-end gap-2 sm:gap-2.5 border-t border-border-subtle">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-border-subtle text-xs font-medium text-foreground hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition-all cursor-pointer border border-cetiya-blue-light/30"
          >
            {isPending && <CetiyaSpinner size="xs" variant="white" />}
            <span>{isEditing ? 'Simpan Perubahan' : 'Buat Album'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
