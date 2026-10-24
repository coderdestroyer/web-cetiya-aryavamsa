'use client'

import { useState, useTransition } from 'react'
import type { Database } from '@/types/database'
import {
  savePaymentMethodAction,
  togglePaymentMethodStatusAction,
} from '@/lib/admin/actions'
import {
  CreditCard,
  Plus,
  Edit2,
  Check,
  AlertCircle,
  Loader2,
  X,
  QrCode,
  Building2,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'

type PaymentMethodRow = Database['public']['Tables']['payment_methods']['Row']

interface PaymentMethodsManagerProps {
  initialMethods: PaymentMethodRow[]
}

export function PaymentMethodsManager({ initialMethods }: PaymentMethodsManagerProps) {
  const [methods, setMethods] = useState<PaymentMethodRow[]>(initialMethods)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMethod, setEditingMethod] = useState<PaymentMethodRow | null>(null)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  // Form inputs
  const [bankName, setBankName] = useState('')
  const [accountHolder, setAccountHolder] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [instructions, setInstructions] = useState('')
  const [qrImageUrl, setQrImageUrl] = useState('')
  const [isActive, setIsActive] = useState(true)

  const openCreateModal = () => {
    setEditingMethod(null)
    setBankName('')
    setAccountHolder('')
    setAccountNumber('')
    setInstructions('')
    setQrImageUrl('')
    setIsActive(true)
    setModalOpen(true)
  }

  const openEditModal = (item: PaymentMethodRow) => {
    setEditingMethod(item)
    setBankName(item.bank_name)
    setAccountHolder(item.account_holder)
    setAccountNumber(item.account_number)
    setInstructions(item.instructions || '')
    setQrImageUrl(item.qr_image_url || '')
    setIsActive(item.is_active)
    setModalOpen(true)
  }

  const handleToggle = (id: string, currentStatus: boolean) => {
    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await togglePaymentMethodStatusAction(id, currentStatus)
        if (res.success) {
          setMethods((prev) =>
            prev.map((m) => (m.id === id ? { ...m, is_active: !currentStatus } : m))
          )
          setStatusMessage({ type: 'success', text: res.message })
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Terjadi kesalahan.',
        })
      }
    })
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatusMessage(null)

    const formData = new FormData()
    if (editingMethod) {
      formData.append('id', editingMethod.id)
    }
    formData.append('bankName', bankName)
    formData.append('accountHolder', accountHolder)
    formData.append('accountNumber', accountNumber)
    formData.append('instructions', instructions)
    formData.append('qrImageUrl', qrImageUrl)
    formData.append('isActive', String(isActive))

    startTransition(async () => {
      try {
        const res = await savePaymentMethodAction(formData)
        if (res.success) {
          setStatusMessage({ type: 'success', text: res.message })
          setModalOpen(false)
          window.location.reload()
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal menyimpan rekening.',
        })
      }
    })
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Alert Notification */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 animate-in fade-in ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex items-center justify-between bg-surface p-4 rounded-2xl border border-border-subtle shadow-2xs">
        <div>
          <span className="text-sm font-semibold text-foreground block">
            Daftar Rekening & QRIS ({methods.length})
          </span>
          <span className="text-xs text-zinc-500">
            Rekening resmi yang aktif akan ditampilkan pada landing page dan instruksi pembayaran donasi.
          </span>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Rekening / QR</span>
        </button>
      </div>

      {/* Payment Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {methods.length === 0 ? (
          <div className="col-span-full py-12 text-center text-zinc-400 bg-surface rounded-2xl border border-border-subtle">
            Belum ada metode pembayaran yang terdaftar. Tambahkan rekening bank atau QRIS resmi Cetiya.
          </div>
        ) : (
          methods.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-aryavamsa-gold/60 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-buddha-bronze">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-sm text-cetiya-blue-dark">
                      {item.bank_name}
                    </span>
                  </div>

                  <button
                    onClick={() => openEditModal(item)}
                    className="p-1.5 rounded-lg border border-border-subtle hover:bg-surface-muted text-zinc-600 cursor-pointer transition-colors"
                    title="Edit Rekening"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1 bg-surface-muted/50 p-3 rounded-xl border border-border-subtle">
                  <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
                    Nomor Rekening / Kode
                  </span>
                  <span className="font-mono text-base font-bold text-foreground block">
                    {item.account_number}
                  </span>
                  <span className="text-xs text-zinc-600 block">
                    A/N: <strong>{item.account_holder}</strong>
                  </span>
                </div>

                {item.instructions && (
                  <p className="text-xs text-zinc-500 italic">
                    &ldquo;{item.instructions}&rdquo;
                  </p>
                )}
              </div>

              {/* Footer Toggle Status */}
              <div className="pt-3 border-t border-border-subtle flex items-center justify-between">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${
                    item.is_active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-zinc-100 text-zinc-500 border-zinc-200'
                  }`}
                >
                  {item.is_active ? 'AKTIF' : 'NON-AKTIF'}
                </span>

                <button
                  onClick={() => handleToggle(item.id, item.is_active)}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cetiya-blue hover:underline cursor-pointer disabled:opacity-50"
                >
                  {item.is_active ? (
                    <>
                      <ToggleRight className="w-5 h-5 text-emerald-600" />
                      <span>Nonaktifkan</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="w-5 h-5 text-zinc-400" />
                      <span>Aktifkan</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Form Create / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface max-w-lg w-full rounded-3xl border border-border-subtle shadow-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-buddha-bronze">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark">
                  {editingMethod ? 'Edit Metode Pembayaran' : 'Tambah Rekening Baru'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-foreground block">
                  Nama Bank / Provider *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bank BCA, Mandiri, QRIS Cetiya"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground block">
                  Atas Nama Pemilik Rekening *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: YAYASAN CETIYA ARYAVAMSA"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground block">
                  Nomor Rekening *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 546-088-9911"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm font-mono focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground block">
                  Petunjuk Transfer / Catatan <span className="font-normal text-zinc-400">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Cantumkan berita 'Dana Cetiya' pada transaksi"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground block">
                  URL Gambar QRIS <span className="font-normal text-zinc-400">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="URL gambar QRIS jika ada"
                  value={qrImageUrl}
                  onChange={(e) => setQrImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isMethodActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded border-border-subtle text-cetiya-blue focus:ring-aryavamsa-gold cursor-pointer"
                />
                <label htmlFor="isMethodActive" className="font-medium text-foreground cursor-pointer">
                  Aktifkan rekening ini untuk donasi publik
                </label>
              </div>

              <div className="pt-4 border-t border-border-subtle flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border-subtle text-foreground hover:bg-surface-muted font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white font-semibold disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingMethod ? 'Simpan Perubahan' : 'Tambah Rekening'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
