'use client'

import { useState, useEffect, useTransition, useRef } from 'react'
import type { Database } from '@/types/database'
import { savePaymentMethodAction } from '@/lib/admin/actions'
import { Modal } from '@/components/ui/Modal'
import {
  CreditCard,
  Building2,
  User,
  Hash,
  FileText,
  Upload,
  X,
  QrCode,
  Sparkles,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

type PaymentMethodRow = Database['public']['Tables']['payment_methods']['Row']

interface PaymentMethodModalProps {
  isOpen: boolean
  method: PaymentMethodRow | null
  onClose: () => void
  onSuccess: (savedMethod: PaymentMethodRow) => void
  onError?: (message: string) => void
}

export function PaymentMethodModal({
  isOpen,
  method,
  onClose,
  onSuccess,
  onError,
}: PaymentMethodModalProps) {
  const [bankName, setBankName] = useState('')
  const [accountHolder, setAccountHolder] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [instructions, setInstructions] = useState('')
  const [isActive, setIsActive] = useState(true)

  const [existingQrImageUrl, setExistingQrImageUrl] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [isPending, startTransition] = useTransition()
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (method) {
      setBankName(method.bank_name)
      setAccountHolder(method.account_holder)
      setAccountNumber(method.account_number)
      setInstructions(method.instructions || '')
      setIsActive(method.is_active)
      setExistingQrImageUrl(method.qr_image_url || null)
      setSelectedFile(null)
      setPreviewUrl(method.qr_image_url || null)
    } else {
      setBankName('')
      setAccountHolder('')
      setAccountNumber('')
      setInstructions('')
      setIsActive(true)
      setExistingQrImageUrl(null)
      setSelectedFile(null)
      setPreviewUrl(null)
    }
  }, [method, isOpen])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        onError?.('File QRIS harus berupa gambar (PNG, JPG, WebP).')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        onError?.('Ukuran file QRIS maksimal 5MB.')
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
    setExistingQrImageUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    startTransition(async () => {
      try {
        const formData = new FormData()
        if (method) {
          formData.append('id', method.id)
        }
        formData.append('bankName', bankName)
        formData.append('accountHolder', accountHolder)
        formData.append('accountNumber', accountNumber)
        formData.append('instructions', instructions)
        formData.append('isActive', String(isActive))

        if (selectedFile) {
          formData.append('qrImageFile', selectedFile)
        } else if (existingQrImageUrl) {
          formData.append('existingQrImageUrl', existingQrImageUrl)
        }

        const res = await savePaymentMethodAction(formData)
        if (res.success && res.method) {
          onSuccess(res.method as PaymentMethodRow)
          onClose()
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Gagal menyimpan rekening pembayaran.')
      }
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title={method ? 'Edit Metode Pembayaran' : 'Tambah Rekening / QRIS Baru'}
      description={
        method
          ? `Perbarui informasi rekening atau barcode QRIS resmi.`
          : 'Daftarkan rekening bank atau QRIS resmi Cetiya Aryavamsa untuk penerimaan dana umat.'
      }
      icon={
        <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-cetiya-blue border border-blue-200">
          <CreditCard className="w-4 h-4" />
        </div>
      }
      showCloseButton={!isPending}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
        {/* Nama Bank / Metode */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Nama Bank / Penyedia Layanan <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              placeholder="Contoh: Bank BCA, Bank Mandiri, QRIS Aryavamsa"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Atas Nama Pemilik */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Atas Nama Pemilik Rekening <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              placeholder="Contoh: YAYASAN CETIYA ARYAVAMSA"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Nomor Rekening */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Nomor Rekening / Kode Tagihan <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Hash className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              placeholder="Contoh: 546-088-9911 atau ID Merchant"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground font-mono focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Petunjuk Transfer */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Petunjuk Transfer / Catatan <span className="text-zinc-400 font-normal">(Opsional)</span>
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3 pointer-events-none" />
            <textarea
              rows={2}
              placeholder="Contoh: Mohon tambahkan kode unik atau berita transfer 'Dana Cetiya'..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Unggah Gambar QRIS (Upload File / Choose File) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Gambar Barcode QRIS <span className="text-zinc-400 font-normal">(Unggah File)</span>
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/jpg"
            onChange={handleFileChange}
            className="hidden"
            id="qris-image-file-input"
          />

          {previewUrl ? (
            <div className="relative rounded-2xl border border-border-subtle overflow-hidden bg-surface-muted/40 p-2.5 flex items-center gap-3">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white shrink-0 border border-border-subtle p-1 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="QRIS Preview"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex-1 min-w-0 text-left">
                <span className="text-xs font-semibold text-foreground block truncate">
                  {selectedFile ? selectedFile.name : 'Gambar QRIS tersimpan'}
                </span>
                <span className="text-[11px] text-zinc-400 block mt-0.5">
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                    : 'Gambar QRIS aktif'}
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
              className="border-2 border-dashed border-border-subtle hover:border-aryavamsa-gold rounded-2xl p-4 text-center bg-surface-muted/20 hover:bg-aryavamsa-gold-pale/20 transition-all cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-aryavamsa-gold-dark mx-auto mb-1.5 group-hover:scale-105 transition-transform">
                <QrCode className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-foreground block">
                Pilih atau Unggah Gambar QRIS
              </span>
              <span className="text-[11px] text-zinc-400 mt-0.5 block">
                Format PNG, JPG, JPEG, atau WebP (Maksimal 5MB)
              </span>
            </div>
          )}
        </div>

        {/* Checkbox Status Aktif */}
        <div className="p-3 rounded-xl bg-surface-muted/30 border border-border-subtle flex items-center justify-between">
          <div>
            <label htmlFor="isMethodActiveCheckbox" className="font-semibold text-foreground block cursor-pointer">
              Status Aktif Rekening
            </label>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              Rekening aktif akan ditampilkan sebagai opsi pembayaran resmi pada donasi umat.
            </span>
          </div>
          <input
            type="checkbox"
            id="isMethodActiveCheckbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 rounded border-border-subtle text-cetiya-blue focus:ring-aryavamsa-gold cursor-pointer"
          />
        </div>

        {/* Notice */}
        <div className="p-3 rounded-xl bg-aryavamsa-gold-pale/60 border border-aryavamsa-gold/30 text-[11px] text-buddha-bronze leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-aryavamsa-gold-dark shrink-0 mt-0.5" />
          <span>
            Setiap perubahan data nomor rekening dan QRIS dicatat secara transparan di dalam <strong>Audit Log</strong> sistem.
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
            <span>{method ? 'Simpan Perubahan' : 'Tambah Rekening'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
