'use client'

import { useState, useEffect, useRef, useTransition } from 'react'
import type { Database, ContentStatus } from '@/types/database'
import { saveEventAction } from '@/lib/content/actions'
import { Modal } from '@/components/ui/Modal'
import Image from 'next/image'
import {
  CalendarDays,
  MapPin,
  Clock,
  Image as ImageIcon,
  Upload,
  X,
  FileText,
  Calendar,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

type EventRow = Database['public']['Tables']['events']['Row']

interface EventModalProps {
  isOpen: boolean
  event: EventRow | null
  activeCampaigns?: Array<{ id: string; title: string }>
  onClose: () => void
  onSuccess: (saved: EventRow) => void
  onError?: (msg: string) => void
}

export function EventModal({
  isOpen,
  event,
  activeCampaigns = [],
  onClose,
  onSuccess,
  onError,
}: EventModalProps) {
  const [title, setTitle] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('Dhammasala Cetiya Aryavamsa')
  const [timeText, setTimeText] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [status, setStatus] = useState<ContentStatus>('DRAFT')
  const [campaignId, setCampaignId] = useState('')

  // File upload & preview state
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (event) {
      setTitle(event.title)
      setShortDescription(event.short_description || '')
      setDescription(event.description || '')
      setLocation(event.location || 'Dhammasala Cetiya Aryavamsa')
      setTimeText(event.time_text || '')
      // format to datetime-local string (YYYY-MM-DDTHH:mm)
      if (event.start_date) {
        const d = new Date(event.start_date)
        setStartDate(d.toISOString().slice(0, 16))
      } else {
        setStartDate('')
      }
      if (event.end_date) {
        const d = new Date(event.end_date)
        setEndDate(d.toISOString().slice(0, 16))
      } else {
        setEndDate('')
      }
      setStatus(event.status)
      setCampaignId(event.campaign_id || '')
      setPreviewUrl(event.cover_image_url || null)
    } else {
      setTitle('')
      setShortDescription('')
      setDescription('')
      setLocation('Dhammasala Cetiya Aryavamsa')
      setTimeText('19:00 - 21:00 WIB')
      const today = new Date()
      today.setHours(19, 0, 0, 0)
      setStartDate(today.toISOString().slice(0, 16))
      setEndDate('')
      setStatus('DRAFT')
      setCampaignId('')
      setPreviewUrl(null)
    }
    setImageFile(null)
  }, [event, isOpen])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        onError?.('Pilih file gambar berformat JPG, PNG, atau WebP.')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        onError?.('Ukuran gambar maksimal 5MB.')
        return
      }
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setPreviewUrl(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    startTransition(async () => {
      try {
        const formData = new FormData()
        if (event?.id) formData.append('id', event.id)
        formData.append('title', title)
        formData.append('short_description', shortDescription)
        formData.append('description', description)
        formData.append('location', location)
        formData.append('time_text', timeText)
        formData.append('start_date', startDate)
        if (endDate) formData.append('end_date', endDate)
        formData.append('status', status)
        if (campaignId) {
          formData.append('campaign_id', campaignId)
        } else {
          formData.append('campaign_id', '')
        }
        if (imageFile) {
          formData.append('cover_image', imageFile)
        } else if (previewUrl && !previewUrl.startsWith('blob:')) {
          formData.append('existing_cover_url', previewUrl)
        }

        const res = await saveEventAction(formData)
        if (res.success && res.event) {
          onSuccess(res.event)
          onClose()
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Gagal menyimpan kegiatan.')
      }
    })
  }

  const isEditing = Boolean(event)

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title={isEditing ? 'Ubah Informasi Kegiatan' : 'Tambah Kegiatan / Puja Bakti'}
      description={
        isEditing
          ? `Perbarui detail, jadwal, atau lokasi untuk "${event?.title}".`
          : 'Daftarkan jadwal puja bakti, perayaan hari besar, atau kegiatan Dhamma baru.'
      }
      icon={
        <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-buddha-bronze border border-aryavamsa-gold/30">
          <CalendarDays className="w-4 h-4 text-aryavamsa-gold-dark" />
        </div>
      }
      showCloseButton={!isPending}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
        {/* Judul Kegiatan */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Judul Kegiatan <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Puja Bakti Sebulan Asadha & Meditasi Bersama"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
          />
        </div>

        {/* Tanggal & Waktu */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-buddha-bronze">
              Waktu Mulai <span className="text-rose-500">*</span>
            </label>
            <input
              type="datetime-local"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-buddha-bronze">
              Waktu Selesai <span className="text-zinc-400 font-normal">(Opsional)</span>
            </label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-buddha-bronze">
              Keterangan Jam
            </label>
            <div className="relative">
              <Clock className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="19:00 - 21:00 WIB"
                value={timeText}
                onChange={(e) => setTimeText(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold"
              />
            </div>
          </div>
        </div>

        {/* Lokasi & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="block text-xs font-semibold text-buddha-bronze">
              Lokasi Penyelenggaraan <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-buddha-bronze">
              Status Publikasi <span className="text-rose-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface text-xs text-foreground font-semibold focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold cursor-pointer"
            >
              <option value="DRAFT">DRAFT (Disimpan Internal)</option>
              <option value="PUBLISHED">PUBLISHED (Tampil Publik)</option>
              <option value="ARCHIVED">ARCHIVED (Diarsipkan)</option>
            </select>
          </div>
        </div>

        {/* Linked Donation Campaign (Option A) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Tautkan ke Program Donasi Paramita <span className="text-zinc-400 font-normal">(Opsional)</span>
          </label>
          <select
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs text-foreground font-medium focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold cursor-pointer"
          >
            <option value="">-- Tidak Ada (Hanya Agenda Kegiatan Saja) --</option>
            {activeCampaigns.map((camp) => (
              <option key={camp.id} value={camp.id}>
                {camp.title}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-foreground/60 leading-relaxed">
            Jika dipilih, tombol &quot;Salurkan Dana Paramita&quot; akan otomatis ditampilkan di halaman detail kegiatan dan mengarahkan umat langsung ke program donasi ini.
          </p>
        </div>

        {/* Cover Image Upload */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Foto Cover / Poster Kegiatan <span className="text-zinc-400 font-normal">(Opsional)</span>
          </label>

          {previewUrl ? (
            <div className="relative w-full h-40 rounded-2xl overflow-hidden border border-border-subtle bg-surface-muted group">
              <Image
                src={previewUrl}
                alt="Pratinjau Cover"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-surface text-foreground text-xs font-semibold shadow-xs hover:bg-surface-muted transition-colors cursor-pointer"
                >
                  Ganti Foto
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="p-1.5 rounded-lg bg-rose-500 text-white shadow-xs hover:bg-rose-600 transition-colors cursor-pointer"
                  title="Hapus Cover"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-32 rounded-2xl border-2 border-dashed border-border-subtle hover:border-aryavamsa-gold bg-surface-muted/30 hover:bg-aryavamsa-gold-pale/20 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer p-4 text-center"
            >
              <div className="p-2.5 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze">
                <Upload className="w-4 h-4 text-aryavamsa-gold-dark" />
              </div>
              <div>
                <span className="font-semibold text-foreground text-xs block">
                  Pilih file gambar poster (PNG, JPG, WebP)
                </span>
                <span className="text-[11px] text-zinc-400">
                  Maksimal 5MB. Rasio lanskap disarankan.
                </span>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Deskripsi Singkat */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Deskripsi Singkat <span className="text-zinc-400 font-normal">(Tampil pada kartu beranda)</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: Perayaan sebulan penuh menyambut hari suci Asadha bersama Sangha dan umat."
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold"
          />
        </div>

        {/* Deskripsi Lengkap */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Rincian & Susunan Acara Kegiatan
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3 pointer-events-none" />
            <textarea
              rows={4}
              placeholder="Tuliskan jadwal susunan acara, tata cara kebaktian, penceramah/Bhante, dan ketentuan pakaian..."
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
            <span>{isEditing ? 'Simpan Perubahan' : 'Tambahkan Kegiatan'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
