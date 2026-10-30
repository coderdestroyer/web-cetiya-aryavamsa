'use client'

import { useState, useTransition, useMemo } from 'react'
import type { Database, ContentStatus } from '@/types/database'
import {
  togglePostStatusAction,
  deletePostAction,
} from '@/lib/content/actions'
import { PostModal } from './PostModal'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import Image from 'next/image'
import {
  Newspaper,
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
  Eye,
  EyeOff,
  Tag,
  Clock,
  Sparkles,
} from 'lucide-react'

type PostRow = Database['public']['Tables']['posts']['Row']

interface PostsManagerProps {
  initialPosts: PostRow[]
}

const ITEMS_PER_PAGE = 20

export function PostsManager({ initialPosts }: PostsManagerProps) {
  const [posts, setPosts] = useState<PostRow[]>(initialPosts)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'BERITA' | 'PENGUMUMAN'>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | ContentStatus>('ALL')
  const [currentPage, setCurrentPage] = useState(1)

  // Status alerts
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPost, setEditingPost] = useState<PostRow | null>(null)
  const [statusTogglingPost, setStatusTogglingPost] = useState<PostRow | null>(null)
  const [deletingPost, setDeletingPost] = useState<PostRow | null>(null)

  const [isPending, startTransition] = useTransition()

  // Summary statistics
  const stats = useMemo(() => {
    return {
      total: posts.length,
      published: posts.filter((p) => p.status === 'PUBLISHED').length,
      draft: posts.filter((p) => p.status === 'DRAFT').length,
      berita: posts.filter((p) => p.category === 'BERITA').length,
      pengumuman: posts.filter((p) => p.category === 'PENGUMUMAN').length,
    }
  }, [posts])

  // Filtered posts
  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.summary && p.summary.toLowerCase().includes(q)) ||
        p.content.toLowerCase().includes(q)

      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [posts, search, categoryFilter, statusFilter])

  // Pagination (20 per page)
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedPosts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
    return filteredPosts.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredPosts, safeCurrentPage])

  const handleSearchChange = (val: string) => {
    setSearch(val)
    setCurrentPage(1)
  }

  // Handle Post Saved
  const handlePostSaved = (saved: PostRow) => {
    setPosts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = saved
        return next
      }
      return [saved, ...prev]
    })
    setStatusMessage({
      type: 'success',
      text: `Berita "${saved.title}" berhasil disimpan.`,
    })
  }

  // Handle Toggle Publish Status
  const handleConfirmToggleStatus = () => {
    if (!statusTogglingPost) return

    const nextStatus: ContentStatus =
      statusTogglingPost.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await togglePostStatusAction(statusTogglingPost.id, nextStatus)
        if (res.success) {
          setPosts((prev) =>
            prev.map((p) =>
              p.id === statusTogglingPost.id ? { ...p, status: nextStatus } : p
            )
          )
          setStatusMessage({ type: 'success', text: res.message })
          setStatusTogglingPost(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal mengubah status publikasi.',
        })
      }
    })
  }

  // Handle Delete Post
  const handleConfirmDelete = () => {
    if (!deletingPost) return

    setStatusMessage(null)
    startTransition(async () => {
      try {
        const res = await deletePostAction(deletingPost.id)
        if (res.success) {
          setPosts((prev) => prev.filter((p) => p.id !== deletingPost.id))
          setStatusMessage({ type: 'success', text: res.message })
          setDeletingPost(null)
        } else {
          setStatusMessage({ type: 'error', text: res.message })
        }
      } catch (err: unknown) {
        setStatusMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal menghapus berita.',
        })
      }
    })
  }

  const getStatusBadge = (status: ContentStatus) => {
    switch (status) {
      case 'PUBLISHED':
        return {
          label: 'PUBLISHED',
          style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        }
      case 'DRAFT':
        return {
          label: 'DRAFT',
          style: 'bg-amber-50 text-amber-800 border-amber-200',
        }
      case 'ARCHIVED':
        return {
          label: 'ARCHIVED',
          style: 'bg-zinc-100 text-zinc-600 border-zinc-200',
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
            <Newspaper className="w-3.5 h-3.5 text-zinc-500" />
            Manajemen Konten
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Kelola Warta & Berita Cetiya
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Mempublikasikan dokumentasi liputan, pengumuman kelembagaan, dan wawasan Dhamma bagi umat.
          </p>
        </div>

        {/* Top-Right "Tulis Berita" Button */}
        <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setEditingPost(null)
              setIsModalOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md border border-cetiya-blue-light/30 transition-all cursor-pointer group"
          >
            <Plus className="w-4 h-4 text-aryavamsa-gold-light group-hover:scale-110 transition-transform" />
            <span>Tulis Berita / Warta</span>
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-zinc-400 font-medium block">Total Artikel</span>
          <span className="font-serif text-2xl font-bold text-cetiya-blue-dark block">
            {stats.total}
          </span>
          <span className="text-[11px] text-zinc-500">Berita & pengumuman</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-emerald-600 font-medium block">Diterbitkan</span>
          <span className="font-serif text-2xl font-bold text-emerald-700 block">
            {stats.published}
          </span>
          <span className="text-[11px] text-zinc-500">Tampil di portal publik</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-blue-600 font-medium block">Warta Berita</span>
          <span className="font-serif text-2xl font-bold text-cetiya-blue block">
            {stats.berita}
          </span>
          <span className="text-[11px] text-zinc-500">Liputan kegiatan</span>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-1">
          <span className="text-xs text-amber-600 font-medium block">Pengumuman</span>
          <span className="font-serif text-2xl font-bold text-amber-700 block">
            {stats.pengumuman}
          </span>
          <span className="text-[11px] text-zinc-500">Info organisasi Cetiya</span>
        </div>
      </div>

      {/* Controls Bar: Search & Category / Status Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-2xl border border-border-subtle shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 text-aryavamsa-gold-dark absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari judul berita, pengumuman, atau konten..."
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

        {/* Filter Badges & Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {/* Category tabs */}
          {[
            { id: 'ALL', label: 'Semua Kategori' },
            { id: 'BERITA', label: 'Warta' },
            { id: 'PENGUMUMAN', label: 'Pengumuman' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setCategoryFilter(tab.id as 'ALL' | 'BERITA' | 'PENGUMUMAN')
                setCurrentPage(1)
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-cetiya-blue text-white shadow-xs'
                  : 'bg-surface-muted/40 hover:bg-surface-muted text-foreground/75 border border-border-subtle'
              }`}
            >
              {tab.label}
            </button>
          ))}

          {/* Status select filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | ContentStatus)
              setCurrentPage(1)
            }}
            className="px-3 py-2 rounded-xl border border-border-subtle bg-surface text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold cursor-pointer"
          >
            <option value="ALL">Status: Semua</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          {(search || categoryFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setCategoryFilter('ALL')
                setStatusFilter('ALL')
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
                <th className="py-3.5 px-4 w-16">Cover</th>
                <th className="py-3.5 px-5">Judul & Ringkasan</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Tanggal Buat</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-sans">
              {paginatedPosts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-zinc-400">
                    <Newspaper className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground/70">
                      Tidak ditemukan warta atau berita yang sesuai.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Klik tombol &quot;Tulis Berita / Warta&quot; untuk membuat artikel baru.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedPosts.map((post, index) => {
                  const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
                  const badge = getStatusBadge(post.status)
                  const dateFormatted = new Date(post.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })

                  return (
                    <tr
                      key={post.id}
                      className="hover:bg-surface-muted/30 transition-colors"
                    >
                      {/* Row Number */}
                      <td className="py-3.5 px-4 text-center text-foreground/60 font-medium text-xs">
                        {rowNumber}
                      </td>

                      {/* Cover Thumbnail */}
                      <td className="py-3.5 px-4">
                        <div className="relative w-12 h-10 rounded-lg overflow-hidden border border-border-subtle bg-surface-muted shrink-0">
                          {post.cover_image_url ? (
                            <Image
                              src={post.cover_image_url}
                              alt={post.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-400">
                              <Newspaper className="w-4 h-4 opacity-40" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Judul & Ringkasan */}
                      <td className="py-3.5 px-5">
                        <div className="space-y-0.5 max-w-sm">
                          <span className="font-semibold text-foreground text-xs block truncate">
                            {post.title}
                          </span>
                          <span className="text-[11px] text-zinc-500 block line-clamp-1">
                            {post.summary || post.content}
                          </span>
                        </div>
                      </td>

                      {/* Kategori Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${
                            post.category === 'PENGUMUMAN'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-blue-50 text-cetiya-blue border-blue-200'
                          }`}
                        >
                          {post.category}
                        </span>
                      </td>

                      {/* Tanggal */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-zinc-600 text-xs">
                        {dateFormatted}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider font-mono ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {/* Toggle Status */}
                          <button
                            type="button"
                            onClick={() => setStatusTogglingPost(post)}
                            className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                            title={
                              post.status === 'PUBLISHED'
                                ? 'Tarik kembali ke Draft'
                                : 'Publikasikan ke Website'
                            }
                            aria-label="Toggle status berita"
                          >
                            {post.status === 'PUBLISHED' ? (
                              <EyeOff className="w-4 h-4 text-amber-600" />
                            ) : (
                              <Eye className="w-4 h-4 text-emerald-600" />
                            )}
                          </button>

                          {/* Edit Action */}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPost(post)
                              setIsModalOpen(true)
                            }}
                            className="p-1.5 rounded-lg text-foreground/70 hover:text-cetiya-blue hover:bg-surface-muted border border-transparent hover:border-border-subtle transition-all cursor-pointer shadow-2xs"
                            title="Edit Artikel"
                            aria-label={`Edit ${post.title}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* Delete Action */}
                          <button
                            type="button"
                            onClick={() => setDeletingPost(post)}
                            className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer shadow-2xs"
                            title="Hapus Artikel"
                            aria-label={`Hapus ${post.title}`}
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
          {paginatedPosts.length === 0 ? (
            <div className="py-12 px-4 text-center text-zinc-400">
              <Newspaper className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/70">
                Tidak ditemukan warta atau berita yang sesuai.
              </p>
            </div>
          ) : (
            paginatedPosts.map((post, index) => {
              const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index + 1
              const badge = getStatusBadge(post.status)
              const dateFormatted = new Date(post.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })

              return (
                <div key={post.id} className="p-4 space-y-3 hover:bg-surface-muted/20 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-5 text-[11px] font-bold text-foreground/50 text-center shrink-0 mt-1">
                        #{rowNumber}
                      </span>
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-border-subtle bg-surface-muted shrink-0">
                        {post.cover_image_url ? (
                          <Image
                            src={post.cover_image_url}
                            alt={post.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-400">
                            <Newspaper className="w-4 h-4 opacity-40" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-xs text-foreground block truncate">
                          {post.title}
                        </span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span
                            className={`inline-flex items-center px-2 py-0.2 rounded-full text-[9px] font-bold border ${
                              post.category === 'PENGUMUMAN'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-blue-50 text-cetiya-blue border-blue-200'
                            }`}
                          >
                            {post.category}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.2 rounded-full text-[9px] font-bold border tracking-wider font-mono ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setStatusTogglingPost(post)}
                        className="p-2 rounded-lg bg-surface-muted/60 border border-border-subtle text-foreground hover:text-cetiya-blue transition-colors cursor-pointer"
                        title="Toggle Status"
                      >
                        {post.status === 'PUBLISHED' ? (
                          <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingPost(post)
                          setIsModalOpen(true)
                        }}
                        className="p-2 rounded-lg bg-surface-muted/60 border border-border-subtle text-foreground hover:text-cetiya-blue transition-colors cursor-pointer"
                        title="Edit Artikel"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingPost(post)}
                        className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 transition-colors cursor-pointer"
                        title="Hapus Artikel"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Summary & Date */}
                  <div className="pl-7 space-y-1 text-xs text-foreground/80">
                    <p className="text-[11px] text-zinc-500 line-clamp-2">
                      {post.summary || post.content}
                    </p>
                    <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] pt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{dateFormatted}</span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ============================================================================== */}
        {/* Pagination Bar */}
        {/* ============================================================================== */}
        <div className="p-3.5 sm:p-4 border-t border-border-subtle bg-surface flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-foreground/75">
          <div className="text-xs text-foreground/70 text-center sm:text-left">
            {filteredPosts.length === 0 ? (
              <span>0 berita</span>
            ) : (
              <span>
                <strong className="text-foreground font-semibold">
                  {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredPosts.length)}
                </strong>{' '}
                dari{' '}
                <strong className="text-foreground font-semibold">{filteredPosts.length}</strong>{' '}
                berita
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
      </div>

      {/* Reusable Form Modal */}
      <PostModal
        isOpen={isModalOpen}
        post={editingPost}
        onClose={() => {
          setIsModalOpen(false)
          setEditingPost(null)
        }}
        onSuccess={handlePostSaved}
        onError={(errMsg) => setStatusMessage({ type: 'error', text: errMsg })}
      />

      {/* Status Toggle Modal */}
      {statusTogglingPost && (
        <ConfirmModal
          isOpen={Boolean(statusTogglingPost)}
          onClose={() => setStatusTogglingPost(null)}
          onConfirm={handleConfirmToggleStatus}
          isLoading={isPending}
          variant={statusTogglingPost.status === 'PUBLISHED' ? 'danger' : 'info'}
          title={
            statusTogglingPost.status === 'PUBLISHED'
              ? 'Tarik Publikasi Artikel?'
              : 'Publikasikan Artikel?'
          }
          message={
            <span>
              {statusTogglingPost.status === 'PUBLISHED' ? (
                <>
                  Artikel <strong>&quot;{statusTogglingPost.title}&quot;</strong> akan ditarik ke status <strong>DRAFT</strong> dan tidak lagi terlihat oleh umat di portal berita publik.
                </>
              ) : (
                <>
                  Artikel <strong>&quot;{statusTogglingPost.title}&quot;</strong> akan dipublikasikan ke portal publik Cetiya Aryavamsa.
                </>
              )}
            </span>
          }
          confirmText={
            statusTogglingPost.status === 'PUBLISHED'
              ? 'Ya, Ubah ke Draft'
              : 'Ya, Publikasikan'
          }
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingPost && (
        <ConfirmModal
          isOpen={Boolean(deletingPost)}
          onClose={() => setDeletingPost(null)}
          onConfirm={handleConfirmDelete}
          isLoading={isPending}
          variant="danger"
          title="Hapus Artikel Berita?"
          message={
            <span>
              Apakah Anda yakin ingin menghapus artikel{' '}
              <strong>&quot;{deletingPost.title}&quot;</strong> secara permanen?
            </span>
          }
          confirmText="Ya, Hapus"
        />
      )}
    </div>
  )
}
