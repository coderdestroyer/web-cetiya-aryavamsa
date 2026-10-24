'use client'

import { useState, useTransition } from 'react'
import type { Database } from '@/types/database'
import {
  saveCampaignAction,
  toggleCampaignStatusAction,
} from '@/lib/admin/actions'
import {
  Heart,
  Plus,
  Edit2,
  Check,
  AlertCircle,
  Loader2,
  X,
  Target,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'

type CampaignRow = Database['public']['Tables']['donation_campaigns']['Row']

interface CampaignsManagerProps {
  initialCampaigns: CampaignRow[]
}

export function CampaignsManager({ initialCampaigns }: CampaignsManagerProps) {
  const [campaigns, setCampaigns] = useState<CampaignRow[]>(initialCampaigns)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<CampaignRow | null>(null)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  // Form states
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [isActive, setIsActive] = useState(true)

  const openCreateModal = () => {
    setEditingCampaign(null)
    setTitle('')
    setDescription('')
    setTargetAmount('')
    setImageUrl('')
    setIsActive(true)
    setModalOpen(true)
  }

  const openEditModal = (camp: CampaignRow) => {
    setEditingCampaign(camp)
    setTitle(camp.title)
    setDescription(camp.description || '')
    setTargetAmount(camp.target_amount ? String(camp.target_amount) : '')
    setImageUrl(camp.image_url || '')
    setIsActive(camp.is_active)
    setModalOpen(true)
  }

  const handleToggleStatus = (id: string, currentStatus: boolean) => {
    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await toggleCampaignStatusAction(id, currentStatus)
        if (res.success) {
          setCampaigns((prev) =>
            prev.map((c) => (c.id === id ? { ...c, is_active: !currentStatus } : c))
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
    if (editingCampaign) {
      formData.append('id', editingCampaign.id)
    }
    formData.append('title', title)
    formData.append('description', description)
    formData.append('targetAmount', targetAmount)
    formData.append('imageUrl', imageUrl)
    formData.append('isActive', String(isActive))

    startTransition(async () => {
      try {
        const res = await saveCampaignAction(formData)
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
          text: err instanceof Error ? err.message : 'Gagal menyimpan program.',
        })
      }
    })
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Alert Message */}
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

      {/* Top Action */}
      <div className="flex items-center justify-between bg-surface p-4 rounded-2xl border border-border-subtle shadow-2xs">
        <div>
          <span className="text-sm font-semibold text-foreground block">
            Daftar Program ({campaigns.length})
          </span>
          <span className="text-xs text-zinc-500">
            Program donasi yang aktif akan tampil di beranda dan opsi form donasi publik.
          </span>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Program Baru</span>
        </button>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campaigns.length === 0 ? (
          <div className="col-span-full py-12 text-center text-zinc-400 bg-surface rounded-2xl border border-border-subtle">
            Belum ada program donasi yang dibuat. Klik tombol di atas untuk menambahkan program baru.
          </div>
        ) : (
          campaigns.map((camp) => {
            const target = camp.target_amount || 0
            const current = camp.current_amount || 0
            const percent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0

            return (
              <div
                key={camp.id}
                className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-aryavamsa-gold/60 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${
                        camp.is_active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-zinc-100 text-zinc-500 border-zinc-200'
                      }`}
                    >
                      {camp.is_active ? 'AKTIF (PUBLIK)' : 'NON-AKTIF'}
                    </span>

                    <button
                      onClick={() => openEditModal(camp)}
                      className="p-1.5 rounded-lg border border-border-subtle hover:bg-surface-muted text-zinc-600 cursor-pointer transition-colors"
                      title="Edit Program"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-serif text-base font-bold text-cetiya-blue-dark line-clamp-1">
                      {camp.title}
                    </h3>
                    <p className="text-xs text-zinc-500 line-clamp-2 mt-1">
                      {camp.description || 'Tidak ada deskripsi.'}
                    </p>
                  </div>

                  {/* Financial Stats */}
                  <div className="space-y-1.5 pt-2 border-t border-border-subtle">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500">Terkumpul:</span>
                      <span className="font-semibold text-emerald-700">
                        {formatCurrency(current)}
                      </span>
                    </div>

                    {target > 0 && (
                      <>
                        <div className="w-full bg-surface-muted h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-aryavamsa-gold h-full rounded-full"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center text-[11px] text-zinc-400">
                          <span>{percent}% tercapai</span>
                          <span>Target: {formatCurrency(target)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Footer Toggle Status */}
                <div className="pt-3 border-t border-border-subtle flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Visibilitas Publik:</span>
                  <button
                    onClick={() => handleToggleStatus(camp.id, camp.is_active)}
                    disabled={isPending}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cetiya-blue hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {camp.is_active ? (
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
            )
          })
        )}
      </div>

      {/* Modal Form Create / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface max-w-lg w-full rounded-3xl border border-border-subtle shadow-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-buddha-bronze">
                  <Heart className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark">
                  {editingCampaign ? 'Edit Program Donasi' : 'Tambah Program Donasi Baru'}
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
                  Judul Program Donasi *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dana Operasional & Altar Cetiya"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground block">
                  Deskripsi Singkat Program
                </label>
                <textarea
                  rows={3}
                  placeholder="Jelaskan tujuan dan peruntukan dana kebajikan ini..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground block">
                  Target Nominal Donasi (Rp) <span className="font-normal text-zinc-400">(Opsional)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="Contoh: 15000000 (Kosongkan jika dana rutin)"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground block">
                  URL Gambar Cover <span className="font-normal text-zinc-400">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="/images/cetiya_hero.jpg atau link foto"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/50 text-foreground text-sm focus:outline-none focus:border-aryavamsa-gold"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded border-border-subtle text-cetiya-blue focus:ring-aryavamsa-gold cursor-pointer"
                />
                <label htmlFor="isActiveToggle" className="font-medium text-foreground cursor-pointer">
                  Aktifkan program ini di halaman publik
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
                  <span>{editingCampaign ? 'Simpan Perubahan' : 'Buat Program'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
