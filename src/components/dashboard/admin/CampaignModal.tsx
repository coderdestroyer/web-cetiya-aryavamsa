'use client'

import { useState, useEffect, useTransition, useRef } from 'react'
import type { Database } from '@/types/database'
import { saveCampaignAction } from '@/lib/admin/actions'
import { Modal } from '@/components/ui/Modal'
import {
  Heart,
  Upload,
  X,
  Image as ImageIcon,
  Target,
  FileText,
  Sparkles,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

type CampaignRow = Database['public']['Tables']['donation_campaigns']['Row']

interface CampaignModalProps {
  isOpen: boolean
  campaign: CampaignRow | null
  onClose: () => void
  onSuccess: (savedCampaign: CampaignRow) => void
  onError?: (message: string) => void
}

export function CampaignModal({
  isOpen,
  campaign,
  onClose,
  onSuccess,
  onError,
}: CampaignModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [isPending, startTransition] = useTransition()
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (campaign) {
      setTitle(campaign.title)
      setDescription(campaign.description || '')
      setTargetAmount(campaign.target_amount ? String(campaign.target_amount) : '')
      setIsActive(campaign.is_active)
      setExistingImageUrl(campaign.image_url || null)
      setSelectedFile(null)
      setPreviewUrl(campaign.image_url || null)
    } else {
      setTitle('')
      setDescription('')
      setTargetAmount('')
      setIsActive(true)
      setExistingImageUrl(null)
      setSelectedFile(null)
      setPreviewUrl(null)
    }
  }, [campaign, isOpen])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        onError?.('File harus berupa gambar (JPG, PNG, WebP).')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        onError?.('Ukuran file gambar maksimal 5MB.')
        return
      }
      setSelectedFile(file)
      const objectUrl = URL.createObjectURL(file)
      setPreviewUrl(objectUrl)
    }
  }

  const handleRemoveImage = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setExistingImageUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    startTransition(async () => {
      try {
        const formData = new FormData()
        if (campaign) {
          formData.append('id', campaign.id)
        }
        formData.append('title', title)
        formData.append('description', description)
        formData.append('targetAmount', targetAmount)
        formData.append('isActive', String(isActive))

        if (selectedFile) {
          formData.append('imageFile', selectedFile)
        } else if (existingImageUrl) {
          formData.append('existingImageUrl', existingImageUrl)
        }

        const res = await saveCampaignAction(formData)
        if (res.success && res.campaign) {
          onSuccess(res.campaign as CampaignRow)
          onClose()
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Gagal menyimpan program donasi.')
      }
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title={campaign ? 'Edit Program Donasi' : 'Tambah Program Donasi Baru'}
      description={
        campaign
          ? `Perbarui rincian, target, dan gambar untuk program donasi ini.`
          : 'Buat program donasi baru untuk wadah kebajikan dan dana paramita umat.'
      }
      icon={
        <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-buddha-bronze border border-aryavamsa-gold/30">
          <Heart className="w-4 h-4 text-aryavamsa-gold-dark" />
        </div>
      }
      showCloseButton={!isPending}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
        {/* Judul Program */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Judul Program Donasi <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              placeholder="Contoh: Dana Operasional & Pelita Altar Cetiya"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Deskripsi Program */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Deskripsi Singkat & Tujuan Program
          </label>
          <textarea
            rows={3}
            placeholder="Jelaskan tujuan kebajikan program dan peruntukan dana yang dihimpun secara transparan..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
          />
        </div>

        {/* Target Nominal */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Target Nominal Donasi (Rp) <span className="text-zinc-400 font-normal">(Opsional)</span>
          </label>
          <div className="relative">
            <Target className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="number"
              min="0"
              step="1000"
              placeholder="Contoh: 15000000 (Kosongkan jika dana rutin berkelanjutan)"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all font-mono"
            />
          </div>
          <p className="text-[11px] text-zinc-400">
            Biarkan kosong jika program tidak memiliki batas target akhir (seperti dana operasional rutin).
          </p>
        </div>

        {/* Input Gambar Cover dengan File Upload (Choose File) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Gambar Cover Program <span className="text-zinc-400 font-normal">(Unggah File)</span>
          </label>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/jpg"
            onChange={handleFileChange}
            className="hidden"
            id="campaign-cover-input"
          />

          {previewUrl ? (
            <div className="relative rounded-2xl border border-border-subtle overflow-hidden bg-surface-muted/40 p-2 flex flex-col sm:flex-row items-center gap-3">
              <div className="relative w-full sm:w-32 h-24 rounded-xl overflow-hidden bg-zinc-100 shrink-0 border border-border-subtle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Cover Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 text-left w-full sm:w-auto">
                <span className="text-xs font-semibold text-foreground block truncate">
                  {selectedFile ? selectedFile.name : 'Gambar cover tersimpan'}
                </span>
                <span className="text-[11px] text-zinc-400 block mt-0.5">
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                    : 'Gambar saat ini'}
                </span>

                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-cetiya-blue bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Ganti File</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border-subtle hover:border-aryavamsa-gold rounded-2xl p-5 text-center bg-surface-muted/20 hover:bg-aryavamsa-gold-pale/20 transition-all cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-aryavamsa-gold-dark mx-auto mb-2 group-hover:scale-105 transition-transform">
                <ImageIcon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-foreground block">
                Pilih atau Unggah File Gambar Cover
              </span>
              <span className="text-[11px] text-zinc-400 mt-1 block">
                Format PNG, JPG, JPEG, atau WebP (Maksimal 5MB)
              </span>
            </div>
          )}
        </div>

        {/* Checkbox Status Aktif */}
        <div className="p-3 rounded-xl bg-surface-muted/30 border border-border-subtle flex items-center justify-between">
          <div>
            <label htmlFor="isActiveCampaign" className="font-semibold text-foreground block cursor-pointer">
              Visibilitas Publik
            </label>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              Program aktif akan tampil di beranda dan formulir donasi umat.
            </span>
          </div>
          <input
            type="checkbox"
            id="isActiveCampaign"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 rounded border-border-subtle text-cetiya-blue focus:ring-aryavamsa-gold cursor-pointer"
          />
        </div>

        {/* Notice */}
        <div className="p-3 rounded-xl bg-aryavamsa-gold-pale/60 border border-aryavamsa-gold/30 text-[11px] text-buddha-bronze leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-aryavamsa-gold-dark shrink-0 mt-0.5" />
          <span>
            Setiap penambahan atau perubahan program donasi akan otomatis dicatat secara transparan di dalam <strong>Audit Log</strong> sistem.
          </span>
        </div>

        {/* Form Action Buttons */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2 sm:gap-2.5 border-t border-border-subtle">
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
            <span>{campaign ? 'Simpan Perubahan' : 'Buat Program'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
