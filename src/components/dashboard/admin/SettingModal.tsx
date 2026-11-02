'use client'

import { useState, useEffect, useTransition } from 'react'
import type { WebsiteSettingItem } from '@/lib/settings/constants'
import { saveWebsiteSettingAction } from '@/lib/admin/actions'
import { Modal } from '@/components/ui/Modal'
import {
  Settings,
  Key,
  FileText,
  Tag,
  Sparkles,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

interface SettingModalProps {
  isOpen: boolean
  setting: WebsiteSettingItem | null
  onClose: () => void
  onSuccess: (saved: WebsiteSettingItem) => void
  onError?: (message: string) => void
}

export function SettingModal({
  isOpen,
  setting,
  onClose,
  onSuccess,
  onError,
}: SettingModalProps) {
  const [key, setKey] = useState('')
  const [value, setValue] = useState('')
  const [category, setCategory] = useState<'general' | 'contact' | 'social'>('general')
  const [description, setDescription] = useState('')

  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (setting) {
      setKey(setting.key)
      setValue(setting.value || '')
      setCategory(setting.category || 'general')
      setDescription(setting.description || '')
    } else {
      setKey('')
      setValue('')
      setCategory('general')
      setDescription('')
    }
  }, [setting, isOpen])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    startTransition(async () => {
      try {
        const res = await saveWebsiteSettingAction({
          key,
          value,
          category,
          description: description || undefined,
        })

        if (res.success && res.setting) {
          onSuccess(res.setting as WebsiteSettingItem)
          onClose()
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.')
      }
    })
  }

  const isEditing = Boolean(setting)

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title={isEditing ? 'Ubah Informasi Pengaturan' : 'Tambah Parameter Pengaturan Baru'}
      description={
        isEditing
          ? `Perbarui nilai data untuk parameter "${setting?.key}".`
          : 'Daftarkan variabel informasi baru untuk profil dan portal publik Cetiya.'
      }
      icon={
        <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-buddha-bronze border border-aryavamsa-gold/30">
          <Settings className="w-4 h-4 text-aryavamsa-gold-dark" />
        </div>
      }
      showCloseButton={!isPending}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
        {/* Key Identifier */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Kata Kunci Unik (Key) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Key className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              disabled={isEditing}
              placeholder="Contoh: hotline_whatsapp, maps_url"
              value={key}
              onChange={(e) => setKey(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
              className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle text-xs sm:text-sm font-mono focus:outline-none transition-all ${
                isEditing
                  ? 'bg-zinc-100 text-zinc-500 cursor-not-allowed'
                  : 'bg-surface-muted/30 text-foreground focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold'
              }`}
            />
          </div>
          <span className="text-[11px] text-zinc-400 block">
            Gunakan huruf kecil dan garis bawah (underscore) sebagai pemisah kata.
          </span>
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Kategori Informasi <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Tag className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'general' | 'contact' | 'social')}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground font-semibold focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold cursor-pointer"
            >
              <option value="general">Umum (Nama Rumah Ibadah, Slogan, Operasional)</option>
              <option value="contact">Kontak (Alamat, Telepon, WhatsApp, Email, Maps)</option>
              <option value="social">Media Sosial (Instagram, YouTube, Facebook, TikTok)</option>
            </select>
          </div>
        </div>

        {/* Value Text */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Nilai / Isi Informasi <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3 pointer-events-none" />
            <textarea
              rows={3}
              required
              placeholder="Masukkan teks nama, alamat, nomor kontak, atau tautan URL..."
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Keterangan Penjelasan <span className="text-zinc-400 font-normal">(Opsional)</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: Nomor kontak hotline sekretariat lantai 1"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
          />
        </div>

        {/* Notice */}
        <div className="p-3 rounded-xl bg-aryavamsa-gold-pale/60 border border-aryavamsa-gold/30 text-[11px] text-buddha-bronze leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-aryavamsa-gold-dark shrink-0 mt-0.5" />
          <span>
            Perubahan pada pengaturan ini akan langsung diterapkan ke footer dan beranda website Cetiya, serta dicatat dalam <strong>Audit Log</strong> sistem.
          </span>
        </div>

        {/* Buttons */}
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
            <span>{isEditing ? 'Simpan Perubahan' : 'Tambah Pengaturan'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
