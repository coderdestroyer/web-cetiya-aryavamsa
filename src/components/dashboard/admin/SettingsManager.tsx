'use client'

import { useState, useTransition, useMemo } from 'react'
import type { WebsiteSettingItem } from '@/lib/settings/constants'
import {
  saveWebsiteSettingAction,
  saveMultipleWebsiteSettingsAction,
  deleteWebsiteSettingAction,
} from '@/lib/admin/actions'
import { SettingModal } from './SettingModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { toast } from 'sonner'
import {
  Settings,
  Plus,
  Pencil,
  Trash2,
  Check,
  AlertCircle,
  X,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Building2,
  Phone,
  Share2,
  Globe,
  Mail,
  MapPin,
  Clock,
  ExternalLink,
  Copy,
  Save,
  Sparkles,
  Heart,
  Power,
} from 'lucide-react'

interface SettingsManagerProps {
  initialSettings: Record<string, WebsiteSettingItem>
}

const ITEMS_PER_PAGE = 20

export function SettingsManager({ initialSettings }: SettingsManagerProps) {
  const [settingsMap, setSettingsMap] = useState<Record<string, WebsiteSettingItem>>(initialSettings)
  const [activeTab, setActiveTab] = useState<'all' | 'general' | 'contact' | 'social'>('all')
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<WebsiteSettingItem | null>(null)
  const [deletingKey, setDeletingKey] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const [isPending, startTransition] = useTransition()

  // Convert map to array for tabular listing
  const settingsArray = useMemo(() => {
    return Object.values(settingsMap)
  }, [settingsMap])

  // Filtered settings
  const filteredSettings = useMemo(() => {
    return settingsArray.filter((item) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        item.key.toLowerCase().includes(q) ||
        item.value.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q))

      const matchesTab = activeTab === 'all' || item.category === activeTab

      return matchesSearch && matchesTab
    })
  }, [settingsArray, search, activeTab])

  // Pagination (20 per page)
  const totalPages = Math.max(1, Math.ceil(filteredSettings.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedSettings = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredSettings.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredSettings, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  const handleTabChange = (tab: 'all' | 'general' | 'contact' | 'social') => {
    setActiveTab(tab)
    setCurrentPage(1)
  }

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  // Handle Save Callback from SettingModal
  const handleSaveSuccess = (saved: WebsiteSettingItem) => {
    setSettingsMap((prev) => ({
      ...prev,
      [saved.key]: saved,
    }))
    toast.success(`Pengaturan "${saved.key}" berhasil disimpan.`)
  }

  // Handle Toggle Donation Feature
  const handleToggleDonation = (newVal: boolean) => {
    const stringVal = newVal ? 'true' : 'false'
    const toastId = toast.loading(
      newVal ? 'Mengaktifkan fitur donasi publik...' : 'Menonaktifkan fitur donasi publik...'
    )

    startTransition(async () => {
      try {
        const res = await saveWebsiteSettingAction({
          key: 'feature_donation_enabled',
          value: stringVal,
          category: 'general',
          description: 'Status aktif/nonaktif fitur dan halaman donasi online publik (true/false)',
        })

        if (res.success && res.setting) {
          setSettingsMap((prev) => ({
            ...prev,
            feature_donation_enabled: res.setting as WebsiteSettingItem,
          }))
          toast.success(
            newVal
              ? 'Fitur donasi online kini AKTIF. Halaman dan tombol donasi dapat diakses oleh publik.'
              : 'Fitur donasi online kini DINONAKTIFKAN. Tautan dan section donasi disembunyikan santun dari publik.',
            { id: toastId }
          )
        } else {
          toast.error(res.message, { id: toastId })
        }
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Gagal memperbarui status fitur donasi.'
        toast.error(errMsg, { id: toastId })
      }
    })
  }

  const isDonationEnabled =
    String(settingsMap.feature_donation_enabled?.value ?? 'true').toLowerCase() !== 'false'

  // Handle Delete Setting
  const handleConfirmDelete = () => {
    if (!deletingKey) return

    const toastId = toast.loading('Menghapus pengaturan website...')
    startTransition(async () => {
      try {
        const res = await deleteWebsiteSettingAction(deletingKey)
        if (res.success) {
          setSettingsMap((prev) => {
            const next = { ...prev }
            delete next[deletingKey]
            return next
          })
          toast.warning(res.message, { id: toastId })
          setDeletingKey(null)
        } else {
          toast.error(res.message, { id: toastId })
        }
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Terjadi kesalahan sistem.'
        toast.error(errMsg, { id: toastId })
      }
    })
  }

  const getCategoryBadge = (cat: 'general' | 'contact' | 'social') => {
    switch (cat) {
      case 'general':
        return {
          label: 'Umum',
          className: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: <Building2 className="w-3 h-3" />,
        }
      case 'contact':
        return {
          label: 'Kontak',
          className: 'bg-blue-50 text-cetiya-blue border-blue-200',
          icon: <Phone className="w-3 h-3" />,
        }
      case 'social':
        return {
          label: 'Sosial Media',
          className: 'bg-purple-50 text-purple-700 border-purple-200',
          icon: <Share2 className="w-3 h-3" />,
        }
    }
  }

  return (
    <div className="space-y-6 font-sans">
      {/* ============================================================================== */}
      {/* Page Header with Top-Right Action Button */}
      {/* ============================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold tracking-wide uppercase border border-border-subtle">
            <Settings className="w-3.5 h-3.5 text-zinc-500" />
            Konfigurasi Portal
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Pengaturan Website & Profil Cetiya
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola nama rumah ibadah, alamat fisik, hotline kontak, email, dan akun sosial media secara dinamis tanpa hard-code.
          </p>
        </div>

        {/* Top-Right "Tambah Parameter" Action Button */}
        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setEditingItem(null)
              setIsModalOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md border border-cetiya-blue-light/30 transition-all cursor-pointer group"
          >
            <Plus className="w-4 h-4 text-aryavamsa-gold-light group-hover:scale-110 transition-transform" />
            <span>Tambah Parameter</span>
          </button>
        </div>
      </div>

      {/* Quick Summary Cards (General Info Overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Rumah Ibadah */}
        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-buddha-bronze">
            <Building2 className="w-4 h-4 text-aryavamsa-gold-dark" />
            <span>Identitas Cetiya</span>
          </div>
          <p className="font-serif text-lg font-bold text-cetiya-blue-dark truncate">
            {settingsMap.temple_name?.value || 'Cetiya Aryavamsa'}
          </p>
          <p className="text-[11px] text-zinc-500 line-clamp-1">
            {settingsMap.tagline?.value || 'Wadah Kebajikan & Pembinaan Dhamma'}
          </p>
        </div>

        {/* Card 2: Kontak Sekretariat */}
        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-buddha-bronze">
            <Phone className="w-4 h-4 text-aryavamsa-gold-dark" />
            <span>Hotline & Kontak</span>
          </div>
          <p className="font-mono text-sm font-bold text-foreground truncate">
            {settingsMap.phone_number?.value || '+62 812-3456-7890'}
          </p>
          <p className="text-[11px] text-zinc-500 truncate">
            {settingsMap.email?.value || 'info@cetiyaaryavamsa.org'}
          </p>
        </div>

        {/* Card 3: Media Sosial */}
        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-buddha-bronze">
            <Share2 className="w-4 h-4 text-aryavamsa-gold-dark" />
            <span>Kanal Media Sosial</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-semibold border border-purple-200 text-[10px]">
              Instagram
            </span>
            <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 font-semibold border border-red-200 text-[10px]">
              YouTube
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200 text-[10px]">
              Facebook
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Terhubung langsung ke footer publik
          </p>
        </div>
      </div>

      {/* Feature Control Banner: Donasi Online (Minimalist & Clean) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
              isDonationEnabled
                ? 'bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30'
                : 'bg-surface-muted text-foreground/40 border-border-subtle'
            }`}
          >
            <Heart className="w-4 h-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm text-cetiya-blue-dark">
                Penyaluran Donasi Online
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                  isDonationEnabled
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-surface-muted text-foreground/60 border-border-subtle'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isDonationEnabled ? 'bg-emerald-500' : 'bg-zinc-400'
                  }`}
                />
                <span>{isDonationEnabled ? 'Aktif' : 'Nonaktif'}</span>
              </span>
            </div>
            <p className="text-xs text-foreground/65 truncate max-w-lg">
              {isDonationEnabled
                ? 'Halaman donasi, section landing page, dan tautan navbar dapat diakses publik.'
                : 'Fitur disembunyikan santun dari publik. Akses URL diarahkan ke kontak sekretariat.'}
            </p>
          </div>
        </div>

        {/* Minimalist Switch Toggle */}
        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
          <span className="text-xs text-foreground/70 font-medium hidden sm:inline">
            {isDonationEnabled ? 'Nonaktifkan' : 'Aktifkan'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isDonationEnabled}
            disabled={isPending}
            onClick={() => handleToggleDonation(!isDonationEnabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/30 disabled:opacity-50 disabled:cursor-not-allowed ${
              isDonationEnabled ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
            title={isDonationEnabled ? 'Klik untuk menonaktifkan fitur donasi' : 'Klik untuk mengaktifkan fitur donasi'}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                isDonationEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Controls Bar: Search & Category Tabs */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-2xl border border-border-subtle shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 text-aryavamsa-gold-dark absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari parameter, nama, alamat, atau link..."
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

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {[
            { id: 'all', label: 'Semua Parameter' },
            { id: 'general', label: 'Umum' },
            { id: 'contact', label: 'Kontak & Alamat' },
            { id: 'social', label: 'Sosial Media' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as 'all' | 'general' | 'contact' | 'social')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-cetiya-blue text-white shadow-xs'
                  : 'bg-surface-muted/40 hover:bg-surface-muted text-foreground/75 border border-border-subtle'
              }`}
            >
              {tab.label}
            </button>
          ))}

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setActiveTab('all')
                setCurrentPage(1)
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs text-zinc-500 hover:text-rose-600 rounded-xl hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer shrink-0"
              title="Reset Filter"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Table Container */}
      <div className="rounded-2xl border border-border-subtle bg-surface shadow-xs overflow-hidden">
        {/* ============================================================================== */}
        {/* DESKTOP & TABLET VIEW (md and up): Tabular Display */}
        {/* ============================================================================== */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-muted/70 border-b border-border-subtle text-foreground/75 uppercase tracking-wider text-[10px] font-semibold">
              <tr>
                <th className="py-3.5 px-4 text-center w-12">No.</th>
                <th className="py-3.5 px-5">Parameter & Penjelasan</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-5">Nilai / Isi Pengaturan</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-sans">
              {paginatedSettings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-zinc-400">
                    <Settings className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground/70">
                      Tidak ditemukan parameter pengaturan yang sesuai.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Coba sesuaikan kata kunci pencarian atau klik tombol &quot;Tambah Parameter&quot;.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedSettings.map((item, index) => {
                  const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
                  const badge = getCategoryBadge(item.category)
                  const isCopied = copiedKey === item.key
                  const isUrl = item.value?.startsWith('http://') || item.value?.startsWith('https://')

                  return (
                    <tr
                      key={item.key}
                      className="hover:bg-surface-muted/30 transition-colors"
                    >
                      {/* Row Number */}
                      <td className="py-3.5 px-4 text-center text-foreground/60 font-medium text-xs">
                        {rowNumber}
                      </td>

                      {/* Parameter Key & Description */}
                      <td className="py-3.5 px-5">
                        <div className="space-y-0.5">
                          <span className="font-mono font-bold text-cetiya-blue text-xs block">
                            {item.key}
                          </span>
                          <span className="text-[11px] text-zinc-500 block">
                            {item.description || 'Parameter sistem Cetiya'}
                          </span>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${badge.className}`}
                        >
                          {badge.icon}
                          {badge.label}
                        </span>
                      </td>

                      {/* Value / Content */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-between gap-3 max-w-lg bg-surface-muted/30 px-3 py-1.5 rounded-xl border border-border-subtle">
                          <span className="text-foreground text-xs font-medium truncate block">
                            {item.value || <em className="text-zinc-400">Kosong</em>}
                          </span>

                          <div className="flex items-center gap-1 shrink-0">
                            {isUrl && item.value && (
                              <a
                                href={item.value}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 text-zinc-400 hover:text-cetiya-blue transition-colors"
                                title="Buka tautan di tab baru"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCopy(item.key, item.value)}
                              className="p-1 text-zinc-400 hover:text-cetiya-blue transition-colors cursor-pointer"
                              title="Salin isi pengaturan"
                            >
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Action Icons Bar */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {/* 1. Edit Action (Pencil) */}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item)
                              setIsModalOpen(true)
                            }}
                            className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                            title="Edit Nilai Pengaturan"
                            aria-label={`Edit ${item.key}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* 2. Delete Action (Trash2) */}
                          <button
                            type="button"
                            onClick={() => setDeletingKey(item.key)}
                            className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer shadow-2xs"
                            title="Hapus Parameter Pengaturan"
                            aria-label={`Hapus ${item.key}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ============================================================================== */}
        {/* MOBILE VIEW (Screens < md): Responsive Card List */}
        {/* ============================================================================== */}
        <div className="block md:hidden divide-y divide-border-subtle font-sans">
          {paginatedSettings.length === 0 ? (
            <div className="py-12 px-4 text-center text-zinc-400">
              <Settings className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/70">
                Tidak ditemukan parameter pengaturan yang sesuai.
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Coba sesuaikan kata kunci pencarian atau klik tombol Tambah Parameter.
              </p>
            </div>
          ) : (
            paginatedSettings.map((item, index) => {
              const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
              const badge = getCategoryBadge(item.category)
              const isCopied = copiedKey === item.key

              return (
                <div key={item.key} className="p-4 space-y-3 hover:bg-surface-muted/20 transition-colors">
                  {/* Row 1: Key, Category & Action Buttons */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 text-[11px] font-bold text-foreground/50 text-center shrink-0">
                        #{rowNumber}
                      </span>
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-xs text-cetiya-blue block truncate">
                          {item.key}
                        </span>
                        <span className="text-[11px] text-zinc-400 block truncate">
                          {item.description || 'Pengaturan website'}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item)
                          setIsModalOpen(true)
                        }}
                        className="p-2 rounded-lg text-foreground/70 hover:text-cetiya-blue bg-surface-muted/50 border border-border-subtle transition-all cursor-pointer"
                        title="Edit Data Pengaturan"
                        aria-label={`Edit ${item.key}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingKey(item.key)}
                        className="p-2 rounded-lg text-rose-600 bg-rose-50/80 border border-rose-200 transition-all cursor-pointer"
                        title="Hapus Pengaturan"
                        aria-label={`Hapus ${item.key}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Category Badge */}
                  <div className="pl-7">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${badge.className}`}
                    >
                      {badge.icon}
                      {badge.label}
                    </span>
                  </div>

                  {/* Row 3: Value Box with Copy */}
                  <div className="pl-7 flex items-center justify-between gap-2 bg-surface-muted/40 p-2.5 rounded-xl border border-border-subtle/60">
                    <span className="text-xs text-foreground font-medium truncate block">
                      {item.value || <em className="text-zinc-400">Kosong</em>}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopy(item.key, item.value)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-border-subtle text-[11px] font-medium text-foreground hover:bg-surface-muted transition-colors cursor-pointer shrink-0 shadow-2xs"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-700">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-zinc-400" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ============================================================================== */}
        {/* Responsive Pagination Bar (Max 20 Items per Page) */}
        {/* ============================================================================== */}
        <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
          <div className="text-xs text-foreground/70 text-center sm:text-left">
            {filteredSettings.length === 0 ? (
              <span>0 parameter</span>
            ) : (
              <span>
                <strong className="text-foreground font-semibold">
                  {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredSettings.length)}
                </strong>{' '}
                dari{' '}
                <strong className="text-foreground font-semibold">{filteredSettings.length}</strong>{' '}
                parameter pengaturan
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

            {/* Page indicator pills */}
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
      </div>

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 1: FORM TAMBAH / EDIT PENGATURAN */}
      {/* ============================================================================== */}
      <SettingModal
        isOpen={isModalOpen}
        setting={editingItem}
        onClose={() => {
          setIsModalOpen(false)
          setEditingItem(null)
        }}
        onSuccess={handleSaveSuccess}
        onError={(errMsg) => toast.error(errMsg)}
      />

      {/* ============================================================================== */}
      {/* REUSABLE MODAL 2: KONFIRMASI HAPUS PARAMETER */}
      {/* ============================================================================== */}
      {deletingKey && (
        <ConfirmModal
          isOpen={!!deletingKey}
          onClose={() => setDeletingKey(null)}
          onConfirm={handleConfirmDelete}
          isLoading={isPending}
          variant="danger"
          title="Hapus Parameter Pengaturan?"
          message={
            <span>
              Apakah Anda yakin ingin menghapus parameter pengaturan{' '}
              <strong>&quot;{deletingKey}&quot;</strong>?
            </span>
          }
          confirmText="Ya, Hapus"
        />
      )}
    </div>
  )
}
