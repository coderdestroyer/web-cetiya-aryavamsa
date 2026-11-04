'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  User,
  Mail,
  Lock,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ChevronRight,
  Sparkles,
  KeyRound,
  Save,
  HelpCircle,
  ArrowRight,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'
import {
  updateProfileInfoAction,
  changeEmailAction,
  changePasswordAction,
  type ProfileActionResult,
} from '@/lib/profile/actions'
import type { UserRole } from '@/types/database'
import { toast } from 'sonner'

interface ProfileManagerProps {
  user: {
    id: string
    email?: string
    created_at?: string
    isGoogleUser?: boolean
  }
  profile: {
    id: string
    full_name: string
    phone_number: string | null
    role: UserRole
    avatar_url: string | null
    created_at?: string
  }
}

export function ProfileManager({ user, profile }: ProfileManagerProps) {
  const isGoogle = Boolean(user.isGoogleUser)

  // Form 1: Edit Profile (Nama & Telepon)
  const [fullName, setFullName] = useState(profile.full_name)
  const [phoneNumber, setPhoneNumber] = useState(profile.phone_number || '')
  const [infoState, setInfoState] = useState<ProfileActionResult | null>(null)
  const [isPendingInfo, startTransitionInfo] = useTransition()

  // Form 2: Change Email
  const [newEmail, setNewEmail] = useState('')
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('')
  const [showEmailPassword, setShowEmailPassword] = useState(false)
  const [emailState, setEmailState] = useState<ProfileActionResult | null>(null)
  const [isPendingEmail, startTransitionEmail] = useTransition()

  // Form 3: Change Password
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordState, setPasswordState] = useState<ProfileActionResult | null>(null)
  const [isPendingPassword, startTransitionPassword] = useTransition()

  // Active Tab
  const [activeTab, setActiveTab] = useState<'info' | 'email' | 'password' | 'security'>('info')

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-'
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  const getRoleBadgeStyle = (r: UserRole) => {
    switch (r) {
      case 'ADMIN':
        return 'bg-purple-50 text-purple-700 border-purple-200'
      case 'BENDAHARA':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200'
      case 'MUDA_MUDI':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      default:
        return 'bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30'
    }
  }

  // Handle Form 1: Update Info
  const handleUpdateInfo = (e: React.FormEvent) => {
    e.preventDefault()
    setInfoState(null)

    const formData = new FormData()
    formData.append('fullName', fullName)
    formData.append('phoneNumber', phoneNumber)

    const toastId = toast.loading('Menyimpan perubahan profil...')
    startTransitionInfo(async () => {
      const res = await updateProfileInfoAction(null, formData)
      setInfoState(res)
      if (res.success) {
        toast.success(res.message, { id: toastId })
      } else {
        toast.error(res.message, { id: toastId })
      }
    })
  }

  // Handle Form 2: Change Email
  const handleChangeEmail = (e: React.FormEvent) => {
    e.preventDefault()
    setEmailState(null)

    const formData = new FormData()
    formData.append('newEmail', newEmail)
    formData.append('currentPassword', emailCurrentPassword)

    const toastId = toast.loading('Mengajukan perubahan alamat email...')
    startTransitionEmail(async () => {
      const res = await changeEmailAction(null, formData)
      setEmailState(res)
      if (res.success) {
        toast.success(res.message, { id: toastId, duration: 6000 })
        setNewEmail('')
        setEmailCurrentPassword('')
      } else {
        toast.error(res.message, { id: toastId })
      }
    })
  }

  // Handle Form 3: Change Password
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordState(null)

    const formData = new FormData()
    formData.append('currentPassword', currentPassword)
    formData.append('newPassword', newPassword)
    formData.append('confirmPassword', confirmPassword)

    const toastId = toast.loading('Memperbarui kata sandi...')
    startTransitionPassword(async () => {
      const res = await changePasswordAction(null, formData)
      setPasswordState(res)
      if (res.success) {
        toast.success(res.message, { id: toastId })
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        toast.error(res.message, { id: toastId })
      }
    })
  }

  return (
    <div className="space-y-8 font-sans">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-foreground/60 mb-2">
            <Link href="/dashboard" className="hover:text-cetiya-blue transition-colors">
              Dashboard
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-semibold">Pengaturan Profil & Akun</span>
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Profil & Keamanan Akun
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola nama akun, nomor kontak WhatsApp, alamat email, serta kata sandi keamanan Anda.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border tracking-wider uppercase ${getRoleBadgeStyle(
              profile.role
            )}`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Role: {profile.role}
          </span>
        </div>
      </div>

      {/* 2. Profile Identity Summary Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-aryavamsa-gold-pale text-buddha-bronze flex items-center justify-center shrink-0 border border-aryavamsa-gold/40 shadow-inner">
            <User className="w-7 h-7 text-aryavamsa-gold-dark" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-cetiya-blue-dark truncate">
              {profile.full_name}
            </h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground/70">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                {user.email}
              </span>
              {profile.phone_number && (
                <>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    {profile.phone_number}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="text-xs text-foreground/60 border-t sm:border-t-0 sm:border-l border-border-subtle pt-3 sm:pt-0 sm:pl-5 space-y-1 shrink-0">
          <div>
            Bergabung sejak: <strong className="text-foreground font-semibold">{formatDate(profile.created_at || user.created_at)}</strong>
          </div>
          <div className="text-[11px] text-foreground/50">
            ID Akun: <span className="font-mono text-[10px] text-foreground/70">{profile.id.substring(0, 13)}...</span>
          </div>
        </div>
      </div>

      {/* 3. Tab Buttons */}
      <div className="flex border-b border-border-subtle gap-2 overflow-x-auto pb-px">
        <button
          type="button"
          onClick={() => setActiveTab('info')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'info'
              ? 'border-aryavamsa-gold text-cetiya-blue-dark bg-aryavamsa-gold-pale/30'
              : 'border-transparent text-foreground/70 hover:text-foreground hover:bg-surface-muted/50'
          }`}
        >
          <User className="w-4 h-4 text-aryavamsa-gold-dark" />
          <span>Data Pribadi & Kontak</span>
        </button>

        {isGoogle ? (
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'security'
                ? 'border-aryavamsa-gold text-cetiya-blue-dark bg-aryavamsa-gold-pale/30'
                : 'border-transparent text-foreground/70 hover:text-foreground hover:bg-surface-muted/50'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-aryavamsa-gold-dark" />
            <span>Keamanan Akun Google</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setActiveTab('email')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'email'
                  ? 'border-aryavamsa-gold text-cetiya-blue-dark bg-aryavamsa-gold-pale/30'
                  : 'border-transparent text-foreground/70 hover:text-foreground hover:bg-surface-muted/50'
              }`}
            >
              <Mail className="w-4 h-4 text-aryavamsa-gold-dark" />
              <span>Pengaturan Email</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('password')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'password'
                  ? 'border-aryavamsa-gold text-cetiya-blue-dark bg-aryavamsa-gold-pale/30'
                  : 'border-transparent text-foreground/70 hover:text-foreground hover:bg-surface-muted/50'
              }`}
            >
              <KeyRound className="w-4 h-4 text-aryavamsa-gold-dark" />
              <span>Ganti Kata Sandi</span>
            </button>
          </>
        )}
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* TAB 1: EDIT NAMA & KONTAK */}
      {/* -------------------------------------------------------------------- */}
      {activeTab === 'info' && (
        <form onSubmit={handleUpdateInfo} className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-6">
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark">
                Informasi Nama & Nomor Kontak
              </h3>
              <p className="text-xs text-foreground/70">
                Nama lengkap akan digunakan pada kartu identitas donatur, tanda terima bukti donasi, dan sertifikat kegiatan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground/80 block mb-1">
                  Nama Lengkap *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Masukkan nama lengkap Anda"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
                  />
                </div>
                {infoState?.errors?.fullName && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {infoState.errors.fullName[0]}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground/80 block mb-1">
                  Nomor WhatsApp / HP
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
                  />
                </div>
                {infoState?.errors?.phoneNumber && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {infoState.errors.phoneNumber[0]}
                  </p>
                )}
                <span className="text-[11px] text-foreground/50 block mt-1">
                  Digunakan untuk konfirmasi verifikasi donasi melalui WhatsApp jika diperlukan.
                </span>
              </div>
            </div>

            {/* Read-only account attributes */}
            <div className="p-4 rounded-2xl bg-surface-muted/50 border border-border-subtle grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] uppercase font-semibold text-foreground/60 tracking-wider block">
                  Peran Hak Akses (Role):
                </span>
                <strong className="text-cetiya-blue-dark text-xs sm:text-sm block mt-0.5">
                  {profile.role}
                </strong>
                <span className="text-[10px] text-foreground/50">
                  Perubahan hak akses hanya dapat ditentukan oleh Administrator Cetiya.
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-semibold text-foreground/60 tracking-wider block">
                  Alamat Email Akun:
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <strong className="text-foreground text-xs sm:text-sm truncate">
                    {user.email}
                  </strong>
                  {isGoogle && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <svg className="w-2.5 h-2.5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      Google Terhubung
                    </span>
                  )}
                </div>
                {isGoogle ? (
                  <span className="text-[10px] text-foreground/50 block mt-0.5">
                    Alamat email disinkronisasi dari Google &amp; dikelola langsung oleh akun Google Anda.
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab('email')}
                    className="text-[11px] text-cetiya-blue hover:underline font-semibold block mt-0.5 cursor-pointer"
                  >
                    Ganti email akun di tab Pengaturan Email &rarr;
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isPendingInfo}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer active:scale-98"
              >
                {isPendingInfo ? (
                  <>
                    <CetiyaSpinner size="sm" variant="white" />
                    <span>Menyimpan Perubahan...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan Profil</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* -------------------------------------------------------------------- */}
      {/* TAB 4: KEAMANAN AKUN GOOGLE (KHUSUS OAUTH) */}
      {/* -------------------------------------------------------------------- */}
      {isGoogle && activeTab === 'security' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-surface border border-border-subtle shadow-2xs flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark">
                Akun Terautentikasi Melalui Google
              </h3>
              <p className="text-xs text-foreground/75 leading-relaxed">
                Anda masuk menggunakan integrasi Google Single Sign-On (OAuth 2.0). Keamanan sandi dan verifikasi identitas akun Anda dilindungi langsung oleh sistem keamanan Google.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Lock className="w-4 h-4 text-aryavamsa-gold-dark" />
                <span>Manajemen Kata Sandi</span>
              </div>
              <p className="text-xs text-foreground/70 leading-relaxed">
                Akun Anda tidak memerlukan kata sandi khusus di portal Cetiya Aryavamsa. Untuk memperbarui kata sandi atau mengaktifkan Verifikasi 2 Langkah (2FA), silakan kelola langsung melalui panel Keamanan Akun Google Anda.
              </p>
              <a
                href="https://myaccount.google.com/security"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-cetiya-blue hover:underline font-semibold pt-1"
              >
                <span>Kelola Keamanan Google</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Mail className="w-4 h-4 text-aryavamsa-gold-dark" />
                <span>Alamat Email Terdaftar</span>
              </div>
              <p className="text-xs text-foreground/70 leading-relaxed">
                Email Anda terdaftar sebagai <strong className="text-foreground">{user.email}</strong>. Email ini terkunci untuk menjaga keabsahan identitas Google OAuth Anda pada data riwayat kebajikan dan donasi cetiya.
              </p>
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tersinkronisasi secara otomatis</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed space-y-1">
              <p className="font-semibold">Informasi Privasi &amp; Perlindungan Data Umat</p>
              <p className="text-amber-800/90">
                Data profil Anda (nama lengkap dan foto profil) disinkronkan demi kemudahan pencatatan donasi. Anda tetap dapat mengubah nama panggilan atau nomor telepon WhatsApp di tab <strong>Data Pribadi &amp; Kontak</strong> kapan saja.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------------- */}
      {/* TAB 2: GANTI EMAIL */}
      {/* -------------------------------------------------------------------- */}
      {!isGoogle && activeTab === 'email' && (
        <form onSubmit={handleChangeEmail} className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-6">
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark">
                Perbarui Alamat Email Akun
              </h3>
              <p className="text-xs text-foreground/70">
                Alamat email digunakan untuk masuk ke akun Anda serta menerima notifikasi status verifikasi donasi.
              </p>
            </div>

            <div className="space-y-4">
              {/* Current Email Display */}
              <div>
                <label className="text-xs font-semibold text-foreground/80 block mb-1">
                  Alamat Email Saat Ini
                </label>
                <div className="p-2.5 px-3.5 rounded-xl border border-border-subtle bg-surface-muted text-xs sm:text-sm text-foreground/80 font-mono">
                  {user.email}
                </div>
              </div>

              {/* New Email Input */}
              <div>
                <label className="text-xs font-semibold text-foreground/80 block mb-1">
                  Alamat Email Baru *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="nama@email-baru.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
                  />
                </div>
                {emailState?.errors?.newEmail && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {emailState.errors.newEmail[0]}
                  </p>
                )}
              </div>

              {/* Password Confirmation */}
              <div>
                <label className="text-xs font-semibold text-foreground/80 block mb-1">
                  Konfirmasi Kata Sandi Saat Ini *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showEmailPassword ? 'text' : 'password'}
                    required
                    value={emailCurrentPassword}
                    onChange={(e) => setEmailCurrentPassword(e.target.value)}
                    placeholder="Masukkan kata sandi akun Anda untuk konfirmasi"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEmailPassword(!showEmailPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground cursor-pointer"
                  >
                    {showEmailPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {emailState?.errors?.currentPassword && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {emailState.errors.currentPassword[0]}
                  </p>
                )}
                <span className="text-[11px] text-foreground/50 block mt-1">
                  Dibutuhkan untuk memastikan bahwa pergantian email dilakukan secara sah oleh pemilik akun.
                </span>
              </div>
            </div>

            {/* Informative Security Notice */}
            <div className="p-4 rounded-2xl bg-aryavamsa-gold-pale/40 border border-aryavamsa-gold/30 text-xs text-buddha-bronze space-y-1">
              <strong className="font-bold flex items-center gap-1.5 text-xs">
                <HelpCircle className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                Catatan Penting Konfirmasi Email:
              </strong>
              <p className="text-[11px] text-foreground/75 leading-relaxed">
                Setelah mengirimkan pengajuan, tautan konfirmasi akan otomatis dikirimkan ke alamat email baru Anda. Alamat email akan resmi diperbarui setelah Anda mengklik tautan konfirmasi tersebut.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isPendingEmail}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer active:scale-98"
              >
                {isPendingEmail ? (
                  <>
                    <CetiyaSpinner size="sm" variant="white" />
                    <span>Memproses Permintaan...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Ajukan Perubahan Email</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* -------------------------------------------------------------------- */}
      {/* TAB 3: GANTI PASSWORD */}
      {/* -------------------------------------------------------------------- */}
      {!isGoogle && activeTab === 'password' && (
        <form onSubmit={handleChangePassword} className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-6">
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark">
                Perbarui Kata Sandi Akun
              </h3>
              <p className="text-xs text-foreground/70">
                Gunakan kombinasi kata sandi yang kuat demi melindungi privasi akun dan data riwayat donasi Anda.
              </p>
            </div>

            <div className="space-y-4 max-w-xl">
              {/* Current Password */}
              <div>
                <label className="text-xs font-semibold text-foreground/80 block mb-1">
                  Kata Sandi Lama *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Masukkan kata sandi lama Anda"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground cursor-pointer"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordState?.errors?.currentPassword && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {passwordState.errors.currentPassword[0]}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label className="text-xs font-semibold text-foreground/80 block mb-1">
                  Kata Sandi Baru *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordState?.errors?.newPassword && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {passwordState.errors.newPassword[0]}
                  </p>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="text-xs font-semibold text-foreground/80 block mb-1">
                  Ulangi Kata Sandi Baru *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordState?.errors?.confirmPassword && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {passwordState.errors.confirmPassword[0]}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isPendingPassword}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer active:scale-98"
              >
                {isPendingPassword ? (
                  <>
                    <CetiyaSpinner size="sm" variant="white" />
                    <span>Menyimpan Kata Sandi...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Perbarui Kata Sandi</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
