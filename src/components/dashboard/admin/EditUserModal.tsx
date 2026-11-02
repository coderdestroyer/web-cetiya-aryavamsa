'use client'

import { useState, useEffect, useTransition } from 'react'
import type { UserRole } from '@/types/database'
import type { ProfileItem } from './UsersTable'
import { updateUserProfileAndRoleAction } from '@/lib/admin/actions'
import { Modal } from '@/components/ui/Modal'
import { Pencil, User, Phone, Shield } from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

interface EditUserModalProps {
  isOpen: boolean
  user: ProfileItem | null
  isSelf: boolean
  onClose: () => void
  onSuccess: (updated: {
    fullName: string
    phoneNumber: string | null
    role: UserRole
  }) => void
  onError?: (message: string) => void
}

const ROLES: UserRole[] = ['USER', 'MUDA_MUDI', 'BENDAHARA', 'ADMIN']

export function EditUserModal({
  isOpen,
  user,
  isSelf,
  onClose,
  onSuccess,
  onError,
}: EditUserModalProps) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<UserRole>('USER')
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '')
      setPhone(user.phone_number || '')
      setRole(user.role || 'USER')
    }
  }, [user])

  if (!user) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      try {
        const res = await updateUserProfileAndRoleAction(user.id, {
          fullName,
          phoneNumber: phone || null,
          role,
        })

        if (res.success) {
          onSuccess({
            fullName: fullName.trim(),
            phoneNumber: phone.trim() || null,
            role,
          })
          onClose()
        } else {
          onError?.(res.message)
        }
      } catch (err: unknown) {
        onError?.(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.')
      }
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title="Edit Pengguna & Role"
      description={`ID: ${user.id.slice(0, 8)}...`}
      icon={
        <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center text-aryavamsa-gold-dark border border-aryavamsa-gold/30">
          <Pencil className="w-4 h-4" />
        </div>
      }
      showCloseButton={!isPending}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name Input */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Nama Lengkap
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Phone / WhatsApp Input */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Nomor WhatsApp / Telepon
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="tel"
              placeholder="Contoh: 081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all"
            />
          </div>
        </div>

        {/* Role Access Select */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-buddha-bronze">
            Role Akses Pengguna
          </label>
          <div className="relative">
            <Shield className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              disabled={isSelf && role === 'ADMIN'}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground font-semibold focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold cursor-pointer"
            >
              {ROLES.map((r) => (
                <option
                  key={r}
                  value={r}
                  disabled={isSelf && r !== 'ADMIN'}
                >
                  {r} {isSelf && r !== 'ADMIN' ? '(Dilarang demosi)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Information Notice */}
        <div className="p-3 rounded-xl bg-aryavamsa-gold-pale/60 border border-aryavamsa-gold/30 text-[11px] text-buddha-bronze leading-relaxed">
          Perubahan role dan profil pengguna akan dicatat secara transparan di dalam{' '}
          <strong>Audit Log</strong> sistem.
        </div>

        {/* Form Action Buttons */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2 sm:gap-2.5">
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
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition-all cursor-pointer"
          >
            {isPending && <CetiyaSpinner size="xs" variant="white" />}
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
