'use client'

import { useState, useEffect, useRef, useTransition } from 'react'
import type { Database, ContentStatus } from '@/types/database'
import { savePostAction } from '@/lib/content/actions'
import { Modal } from '@/components/ui/Modal'
import Image from 'next/image'
import {
  Newspaper,
  Tag,
  Upload,
  X,
  FileText,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

type PostRow = Database['public']['Tables']['posts']['Row']

interface PostModalProps {
  isOpen: boolean
  post: PostRow | null
  onClose: () => void
  onSuccess: (saved: PostRow) => void
  onError?: (msg: string) => void
}

export function PostModal({
  isOpen,
  post,
  onClose,
  onSuccess,
  onError,
}: PostModalProps) {
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('BERITA')
  const [status, setStatus] = useState<ContentStatus>('DRAFT')

  // Cover image upload state
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (post) {
      setTitle(post.title)
      setSummary(post.summary || '')
      setContent(post.content || '')
      setCategory(post.category || 'BERITA')
      setStatus(post.status)
      setPreviewUrl(post.cover_image_url || null)
    } else {
      setTitle('')
      setSummary('')
      setContent('')
      setCategory('BERITA')
      setStatus('DRAFT')
      setPreviewUrl(null)
    }
    setImageFile(null)
  }, [post, isOpen])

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
        if (post?.id) formData.append('id', post.id)
        formData.append('title', title)
        formData.append('summary', summary)
        formData.append('content', content)
        formData.append('category', category)
        formData.append('status', status)
        if (imageFile) {
          formData.append('cover_image', imageFile)
        } else if (previewUrl && !previewUrl.startsWith('blob:')) {
          formData.append('existing_cover_url', previewUrl)
        }

        const res = await savePostAction(formData)
        if (res.success && res.post) {
          onSuccess(res.post)
          onClose()
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Gagal menyimpan warta/berita.')
      }
    })
  }

  const isEditing = Boolean(post)

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title={isEditing ? 'Ubah Warta / Berita Cetiya' : 'Tulis Berita atau Pengumuman'}
      description={
        isEditing
          ? `Perbarui artikel "${post?.title}".`
          : 'Mempublikasikan artikel warta kegiatan, pengumuman Sangha, atau wawasan Dhamma.'
      }
      icon={
        <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-buddha-bronze border border-aryavamsa-gold/30">
          <Newspaper className="w-4 h-4 text-aryavamsa-gold-dark" />
        </div>
      }
      showCloseButton={!isPending}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
        {/* Judul Berita */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Judul Warta / Berita <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Suksesnya Perayaan Hari Waisak 2568 BE di Cetiya Aryavamsa"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
          />
        </div>

        {/* Kategori & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-buddha-bronze">
              Kategori Konten <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Tag className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-border-subtle bg-surface text-xs text-foreground font-semibold focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold cursor-pointer"
              >
                <option value="BERITA">BERITA (Liputan & Informasi)</option>
                <option value="PENGUMUMAN">PENGUMUMAN (Organisasi & Jadwal Penting)</option>
              </select>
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

        {/* Cover Image Upload */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Foto Cover Artikel <span className="text-zinc-400 font-normal">(Opsional)</span>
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
                  Pilih file gambar cover artikel
                </span>
                <span className="text-[11px] text-zinc-400">
                  Maksimal 5MB (PNG, JPG, WebP)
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

        {/* Ringkasan Singkat */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Ringkasan Artikel <span className="text-zinc-400 font-normal">(Snippet cuplikan kartu)</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: Ratusan umat memadati dhammasala mengikuti prosesi pelita dan pradaksina..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold"
          />
        </div>

        {/* Isi Lengkap Konten */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Isi Lengkap Berita / Warta <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3 pointer-events-none" />
            <textarea
              rows={6}
              required
              placeholder="Tuliskan berita lengkap, narasi kegiatan, atau rincian pengumuman di sini..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all leading-relaxed"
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
            <span>{isEditing ? 'Simpan Perubahan' : 'Publikasikan Berita'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
