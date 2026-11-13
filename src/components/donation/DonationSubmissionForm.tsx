'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  FileCheck,
  Copy,
  Check,
  LogIn,
  User,
  Lock,
  ZoomIn,
  Heart,
  Sparkles,
  ArrowRight,
  QrCode,
  X,
  MessageSquare,
} from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'
import { submitPublicDonationAction, type PublicCampaignItem, type PublicPaymentMethodItem } from '@/lib/public/actions'
import { createClient as createBrowserClient } from '@/lib/supabase/client'
import { QrCodeModal } from '@/components/donation/QrCodeModal'

export interface CurrentDonorUser {
  id: string
  email: string
  fullName: string
  phoneNumber?: string | null
}

interface DonationSubmissionFormProps {
  campaign: PublicCampaignItem
  paymentMethods: PublicPaymentMethodItem[]
  currentUser: CurrentDonorUser | null
}

const PRESET_AMOUNTS = [50000, 100000, 250000, 500000, 1000000, 2500000]

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val)
}

export function DonationSubmissionForm({
  campaign,
  paymentMethods,
  currentUser,
}: DonationSubmissionFormProps) {
  const router = useRouter()

  // Authenticated user state: initialized from SSR props, verified/hydrated on browser mount
  const [user, setUser] = useState<CurrentDonorUser | null>(currentUser)
  const [donorEmail, setDonorEmail] = useState(currentUser?.email || '')
  const [donorName, setDonorName] = useState(currentUser?.fullName || '')
  const [donorPhone, setDonorPhone] = useState(currentUser?.phoneNumber || '')
  const [isAuthChecking, setIsAuthChecking] = useState(!currentUser)

  const [selectedMethodId, setSelectedMethodId] = useState<string>(paymentMethods[0]?.id || '')
  const [amount, setAmount] = useState<number | string>('')
  const [userNote, setUserNote] = useState('')
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [proofPreview, setProofPreview] = useState<string | null>(null)

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successResult, setSuccessResult] = useState<{
    referenceNumber: string
    message: string
  } | null>(null)
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null)
  const [isQrModalOpen, setIsQrModalOpen] = useState(false)

  // Hydrate session from client Supabase to ensure email and profile are synchronized
  useEffect(() => {
    let isMounted = true

    async function syncAuth() {
      if (currentUser?.email) {
        setUser(currentUser)
        setDonorEmail(currentUser.email)
        if (currentUser.fullName && !donorName) setDonorName(currentUser.fullName)
        if (currentUser.phoneNumber && !donorPhone) setDonorPhone(currentUser.phoneNumber)
        setIsAuthChecking(false)
        return
      }

      try {
        const supabase = createBrowserClient()

        // 1. Check local session
        const { data: sessionData } = await supabase.auth.getSession()
        const sessionUser = sessionData?.session?.user

        if (sessionUser && isMounted) {
          const email = sessionUser.email || ''
          const fullName = (sessionUser.user_metadata?.full_name as string) || ''
          const phone = (sessionUser.user_metadata?.phone_number as string) || null

          setUser((prev) => prev || {
            id: sessionUser.id,
            email,
            fullName: fullName || 'Umat Cetiya',
            phoneNumber: phone,
          })
          if (email) setDonorEmail(email)
          if (fullName) setDonorName((prev) => prev || fullName)
          if (phone) setDonorPhone((prev) => prev || phone)
          setIsAuthChecking(false)
        }

        // 2. Authoritative check
        const { data: authData } = await supabase.auth.getUser()
        const verifiedUser = authData?.user

        if (verifiedUser && isMounted) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, phone_number')
            .eq('id', verifiedUser.id)
            .maybeSingle()

          const email = verifiedUser.email || ''
          const fullName = profile?.full_name || (verifiedUser.user_metadata?.full_name as string) || 'Umat Cetiya'
          const phone = profile?.phone_number || (verifiedUser.user_metadata?.phone_number as string) || null

          setUser({
            id: verifiedUser.id,
            email,
            fullName,
            phoneNumber: phone,
          })
          if (email) setDonorEmail(email)
          if (fullName) setDonorName((prev) => prev || fullName)
          if (phone) setDonorPhone((prev) => prev || phone)
        } else if (!sessionUser && isMounted && !currentUser) {
          setUser(null)
          setDonorEmail('')
        }
      } catch (err) {
        console.error('Error synchronizing session in form:', err)
      } finally {
        if (isMounted) {
          setIsAuthChecking(false)
        }
      }
    }

    syncAuth()

    return () => {
      isMounted = false
    }
  }, [currentUser])

  const selectedMethod = paymentMethods.find((m) => m.id === selectedMethodId) || paymentMethods[0]

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedAccount(text)
    setTimeout(() => setCopiedAccount(null), 2500)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('Ukuran file bukti transfer maksimal 8MB.')
      return
    }

    setProofFile(file)
    const previewUrl = URL.createObjectURL(file)
    setProofPreview(previewUrl)
    setErrorMsg(null)
  }

  const handleRemoveProof = () => {
    setProofFile(null)
    setProofPreview(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    // PRD Section 14 Guard: User must be logged in
    if (!user) {
      setErrorMsg('Silakan login terlebih dahulu untuk menyalurkan donasi.')
      setTimeout(() => {
        router.push(`/login?redirectTo=/donasi/${campaign.slug}`)
      }, 1500)
      return
    }

    if (!donorName.trim()) {
      setErrorMsg('Nama donatur wajib diisi.')
      return
    }

    const numAmount = Number(amount)
    if (!numAmount || isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Silakan tentukan nominal donasi yang valid.')
      return
    }

    if (!proofFile) {
      setErrorMsg('Mohon lampirkan foto / tangkapan layar bukti transfer.')
      return
    }

    setLoading(true)

    const formData = new FormData()
    formData.append('campaign_id', campaign.id)
    if (selectedMethodId) formData.append('payment_method_id', selectedMethodId)
    formData.append('donor_name', donorName)
    if (donorPhone) formData.append('donor_phone', donorPhone)
    formData.append('donor_email', donorEmail || user.email)
    formData.append('amount', numAmount.toString())
    if (userNote) formData.append('user_note', userNote)
    formData.append('proof_file', proofFile)

    try {
      const res = await submitPublicDonationAction(formData)

      if (!res.success) {
        if (res.requireLogin) {
          setErrorMsg(res.message)
          setTimeout(() => {
            router.push(`/login?redirectTo=/donasi/${campaign.slug}`)
          }, 1500)
        } else {
          setErrorMsg(res.message)
        }
        setLoading(false)
        return
      }

      setSuccessResult({
        referenceNumber: res.referenceNumber || '',
        message: res.message,
      })
    } catch (err: any) {
      setErrorMsg(err?.message || 'Terjadi kesalahan sistem saat mengirimkan data donasi.')
    } finally {
      setLoading(false)
    }
  }

  // 1. Success confirmation view (Receipt style)
  if (successResult) {
    return (
      <div className="rounded-3xl border-2 border-emerald-500/40 bg-surface p-6 sm:p-8 text-center space-y-6 shadow-xl relative overflow-hidden font-sans">
        <div className="absolute -top-14 -right-14 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner border border-emerald-200">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Konfirmasi Berhasil Terkirim
          </span>
          <h3 className="font-serif text-2xl font-bold text-cetiya-blue-dark">
            Anumodana atas Kebajikan Anda!
          </h3>
          <p className="text-xs sm:text-sm text-foreground/80 max-w-md mx-auto leading-relaxed">
            {successResult.message}
          </p>
        </div>

        {/* Receipt Detail Box */}
        <div className="p-5 rounded-2xl bg-surface-muted border border-border-subtle max-w-md mx-auto text-left space-y-2.5 font-sans text-xs shadow-2xs">
          <div className="flex justify-between items-center pb-2 border-b border-border-subtle">
            <span className="text-foreground/60 font-medium">Nomor Referensi</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-cetiya-blue-dark">{successResult.referenceNumber}</span>
              <button
                type="button"
                onClick={() => handleCopy(successResult.referenceNumber)}
                className="p-1 rounded-md hover:bg-surface text-foreground/60 hover:text-aryavamsa-gold-dark transition-colors"
                title="Salin No Referensi"
              >
                {copiedAccount === successResult.referenceNumber ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/60">Program:</span>
            <span className="truncate text-foreground font-semibold max-w-[200px] text-right">{campaign.title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/60">Nama Donatur:</span>
            <span className="truncate text-foreground font-semibold">{donorName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/60">Email:</span>
            <span className="truncate text-foreground/80">{donorEmail || user?.email}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-border-subtle">
            <span className="text-foreground/70 font-semibold">Nominal Donasi:</span>
            <strong className="text-base text-aryavamsa-gold-dark font-mono">
              {formatCurrency(Number(amount))}
            </strong>
          </div>
          <div className="flex justify-between items-center text-[11px] text-foreground/60 pt-1">
            <span>Status Verifikasi:</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
              PENDING VERIFIKASI BENDAHARA
            </span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => {
              setSuccessResult(null)
              setAmount('')
              setProofFile(null)
              setProofPreview(null)
              setUserNote('')
            }}
            className="px-5 py-2.5 rounded-xl border border-border-subtle hover:bg-surface-muted text-xs font-semibold text-foreground transition-all cursor-pointer shadow-2xs"
          >
            Kirim Donasi Lainnya
          </button>
          <Link
            href="/dashboard/donasi"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs transition-all"
          >
            <span>Pantau di Riwayat Donasi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    )
  }

  // 2. Authentication Loading Check
  if (isAuthChecking) {
    return (
      <div className="rounded-3xl border-2 border-aryavamsa-gold/30 bg-surface p-12 text-center space-y-3 flex flex-col items-center justify-center min-h-[300px] shadow-sm">
        <CetiyaSpinner size="md" variant="brand" />
        <p className="text-xs font-medium text-foreground/70">Menghubungkan akun donatur...</p>
      </div>
    )
  }

  // 3. User NOT Logged In View (PRD Section 14 Guard)
  if (!user) {
    return (
      <div className="rounded-3xl border-2 border-aryavamsa-gold/30 bg-surface p-6 sm:p-8 space-y-6 shadow-md text-center font-sans relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-aryavamsa-gold/10 rounded-full blur-2xl pointer-events-none" />

        <div className="w-14 h-14 rounded-2xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark flex items-center justify-center mx-auto shadow-2xs border border-aryavamsa-gold/30">
          <Lock className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-semibold uppercase tracking-wide border border-aryavamsa-gold/30">
            <Heart className="w-3.5 h-3.5 text-aryavamsa-gold" />
            <span>Penyaluran Dana Paramita</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-cetiya-blue-dark">
            Masuk untuk Melakukan Donasi
          </h3>
          <p className="text-xs sm:text-sm text-foreground/75 max-w-md mx-auto leading-relaxed">
            Sesuai tata kelola akuntabilitas Cetiya Aryavamsa, pengiriman bukti donasi mewajibkan akun terdaftar agar seluruh dana tercatat rapi di pembukuan dan riwayat donasi Anda.
          </p>
        </div>

        {/* Feature summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-xs max-w-md mx-auto">
          <div className="p-3 rounded-xl bg-surface-muted border border-border-subtle flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-cetiya-blue-dark block">Riwayat Transparan</strong>
              <span className="text-foreground/70 text-[11px]">Pantau status verifikasi dana kapan saja.</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-surface-muted border border-border-subtle flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-aryavamsa-gold-dark shrink-0 mt-0.5" />
            <div>
              <strong className="text-cetiya-blue-dark block">Verifikasi Akurat</strong>
              <span className="text-foreground/70 text-[11px]">Dicatat langsung di Buku Kas Umum Cetiya.</span>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href={`/login?redirectTo=/donasi/${campaign.slug}`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white text-xs sm:text-sm font-semibold shadow-xs transition-all active:scale-98"
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk ke Akun</span>
          </Link>

          <Link
            href={`/register?redirectTo=/donasi/${campaign.slug}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-surface hover:bg-surface-muted border border-border-subtle text-foreground text-xs sm:text-sm font-semibold transition-all active:scale-98 shadow-2xs"
          >
            <User className="w-4 h-4 text-aryavamsa-gold-dark" />
            <span>Daftar Akun Baru</span>
          </Link>
        </div>
      </div>
    )
  }

  // 4. Logged-in User Form: Aligned with PRD Section 14 sequence
  const currentNumAmount = Number(amount) || 0

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border-2 border-aryavamsa-gold/30 bg-surface shadow-md overflow-hidden relative font-sans space-y-6 p-6 sm:p-7">
      {/* Golden Ambient Blur Glow */}
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-aryavamsa-gold/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header Bar */}
      <div className="border-b border-border-subtle pb-5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-[11px] font-semibold border border-aryavamsa-gold/30">
            <Heart className="w-3.5 h-3.5 text-aryavamsa-gold" />
            <span>Formulir Penyaluran Dana Paramita</span>
          </div>
          {currentNumAmount > 0 && (
            <span className="font-mono text-xs font-bold text-aryavamsa-gold-dark bg-aryavamsa-gold-pale/70 px-2.5 py-0.5 rounded-full border border-aryavamsa-gold/30">
              {formatCurrency(currentNumAmount)}
            </span>
          )}
        </div>
        <h3 className="font-serif text-lg sm:text-xl font-bold text-cetiya-blue-dark">
          {campaign.title}
        </h3>
        <p className="text-xs text-foreground/75 leading-relaxed">
          Ikuti alur di bawah untuk memilih nominal, melakukan transfer, dan melampirkan bukti pengesahan donasi.
        </p>
      </div>

      {/* Step 1: Masukkan Nominal Donasi (PRD Section 14 Step 2) */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-aryavamsa-gold text-white font-bold flex items-center justify-center shrink-0 text-xs shadow-2xs">
              1
            </span>
            <h4 className="font-serif text-sm sm:text-base font-bold text-cetiya-blue-dark">
              Tentukan Nominal Donasi
            </h4>
          </div>
          <span className="text-[11px] text-foreground/60 font-medium">Langkah 1 dari 4</span>
        </div>

        {/* Preset Amount Chips */}
        <div className="grid grid-cols-3 gap-2">
          {PRESET_AMOUNTS.map((amt) => {
            const isSelected = Number(amount) === amt
            return (
              <button
                type="button"
                key={amt}
                onClick={() => setAmount(amt)}
                className={`py-2 px-1 text-xs rounded-xl border font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'border-aryavamsa-gold bg-aryavamsa-gold text-white shadow-xs scale-102'
                    : 'border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80 hover:border-aryavamsa-gold/40'
                }`}
              >
                Rp {amt.toLocaleString('id-ID')}
              </button>
            )
          })}
        </div>

        {/* Custom Input */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-foreground/75 block">
            Atau Tentukan Nominal Sendiri (Rp)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-foreground/50">
              Rp
            </span>
            <input
              type="number"
              min="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Contoh: 150000"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold focus:border-aryavamsa-gold transition-all"
            />
          </div>
          {currentNumAmount > 0 && (
            <p className="text-[11px] text-aryavamsa-gold-dark font-medium pt-0.5">
              Nominal Terpilih: <strong>{formatCurrency(currentNumAmount)}</strong>
            </p>
          )}
        </div>
      </div>

      {/* Step 2: Rekening & QRIS Tujuan (PRD Section 14 Step 3 & 4) */}
      <div className="space-y-3.5 pt-4 border-t border-border-subtle">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-aryavamsa-gold text-white font-bold flex items-center justify-center shrink-0 text-xs shadow-2xs">
              2
            </span>
            <h4 className="font-serif text-sm sm:text-base font-bold text-cetiya-blue-dark">
              Pilih Kanal Pembayaran / Rekening
            </h4>
          </div>
          <span className="text-[11px] text-foreground/60 font-medium">Langkah 2 dari 4</span>
        </div>

        {/* Method selector buttons if more than one */}
        {paymentMethods.length > 1 && (
          <div className="grid grid-cols-2 gap-2">
            {paymentMethods.map((pm) => {
              const isSelected = selectedMethod?.id === pm.id
              return (
                <button
                  type="button"
                  key={pm.id}
                  onClick={() => setSelectedMethodId(pm.id)}
                  className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'border-aryavamsa-gold bg-aryavamsa-gold-pale/70 text-buddha-bronze shadow-xs'
                      : 'border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80'
                  }`}
                >
                  <div className="font-serif text-xs sm:text-sm font-bold truncate">{pm.bank_name}</div>
                  <div className="font-mono text-[11px] text-foreground/70 truncate">{pm.account_number}</div>
                </button>
              )
            })}
          </div>
        )}

        {/* Selected Method Details Card */}
        {selectedMethod && (
          <div className="p-4 rounded-2xl bg-surface-muted border border-border-subtle space-y-3 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-buddha-bronze">
                  {selectedMethod.bank_name}
                </span>
                <div className="font-mono text-lg sm:text-xl font-bold text-cetiya-blue-dark tracking-tight">
                  {selectedMethod.account_number}
                </div>
                <div className="text-xs text-foreground/75">
                  Atas Nama: <strong className="text-foreground">{selectedMethod.account_holder}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(selectedMethod.account_number.replace(/\D/g, ''))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border-subtle text-xs font-semibold text-foreground hover:bg-surface hover:border-aryavamsa-gold transition-colors cursor-pointer self-start sm:self-center shadow-2xs active:scale-98"
              >
                {copiedAccount === selectedMethod.account_number.replace(/\D/g, '') ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-semibold">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    <span>Salin No. Rek</span>
                  </>
                )}
              </button>
            </div>

            {/* QRIS preview trigger if available */}
            {selectedMethod.qr_image_url && (
              <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsQrModalOpen(true)}
                    className="relative w-14 h-14 rounded-xl overflow-hidden border border-aryavamsa-gold/40 hover:border-aryavamsa-gold bg-white p-1 shrink-0 group cursor-pointer transition-all shadow-2xs hover:shadow-md"
                    title="Klik untuk memperbesar QR Code"
                  >
                    <Image
                      src={selectedMethod.qr_image_url}
                      alt={`QRIS ${selectedMethod.bank_name}`}
                      fill
                      className="object-contain group-hover:scale-105 transition-transform"
                    />
                  </button>
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-cetiya-blue-dark block">QRIS Cetiya Tersedia</span>
                    <button
                      type="button"
                      onClick={() => setIsQrModalOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-aryavamsa-gold-dark hover:text-buddha-bronze transition-colors cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Buka &amp; Pindai Barcode QRIS</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Popup QR Code Preview */}
        {selectedMethod?.qr_image_url && (
          <QrCodeModal
            isOpen={isQrModalOpen}
            onClose={() => setIsQrModalOpen(false)}
            bankName={selectedMethod.bank_name}
            accountNumber={selectedMethod.account_number}
            accountHolder={selectedMethod.account_holder}
            qrImageUrl={selectedMethod.qr_image_url}
            instructions={selectedMethod.instructions}
          />
        )}
      </div>

      {/* Step 3: Identitas Donatur & Pelimpahan Jasa (PRD Section 15) */}
      <div className="space-y-3.5 pt-4 border-t border-border-subtle">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-aryavamsa-gold text-white font-bold flex items-center justify-center shrink-0 text-xs shadow-2xs">
              3
            </span>
            <h4 className="font-serif text-sm sm:text-base font-bold text-cetiya-blue-dark">
              Identitas &amp; Doa Kebajikan
            </h4>
          </div>
          <span className="text-[11px] text-foreground/60 font-medium">Langkah 3 dari 4</span>
        </div>

        {/* Verified User Info Pill */}
        <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-emerald-900 font-medium truncate">
              Terkoneksi sebagai: <strong>{user.fullName || user.email}</strong>
            </span>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 uppercase bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
            Akun Aktif
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-foreground/80 block">
              Nama Donatur / Atas Nama Kebajikan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="Nama pribadi / keluarga / nama spiritual"
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-foreground/80 block">
                Nomor WhatsApp / HP
              </label>
              <input
                type="tel"
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                placeholder="0812xxxxxxx"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground/80 block">
                Email Donatur
              </label>
              <input
                type="email"
                value={donorEmail}
                onChange={(e) => setDonorEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground/80 block">
              Pesan Doa / Pelimpahan Jasa (Pattidana) <span className="text-foreground/50 font-normal">(Opsional)</span>
            </label>
            <textarea
              rows={2}
              value={userNote}
              onChange={(e) => setUserNote(e.target.value)}
              placeholder="Tuliskan doa kebajikan, harapan baik, atau pelimpahan jasa untuk leluhur..."
              className="mt-1 w-full px-3.5 py-2 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
            />
          </div>
        </div>
      </div>

      {/* Step 4: Unggah Bukti Transfer (PRD Section 14 Step 5) */}
      <div className="space-y-3.5 pt-4 border-t border-border-subtle">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-aryavamsa-gold text-white font-bold flex items-center justify-center shrink-0 text-xs shadow-2xs">
              4
            </span>
            <h4 className="font-serif text-sm sm:text-base font-bold text-cetiya-blue-dark">
              Unggah Bukti Transfer <span className="text-rose-500">*</span>
            </h4>
          </div>
          <span className="text-[11px] text-foreground/60 font-medium">Langkah 4 dari 4</span>
        </div>

        <div className="border-2 border-dashed border-border-subtle hover:border-aryavamsa-gold rounded-2xl p-4 sm:p-5 text-center transition-all bg-surface-muted/50">
          <input
            type="file"
            id="proof-upload"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          {proofPreview ? (
            <div className="space-y-3">
              <div className="relative aspect-[16/9] max-w-xs mx-auto rounded-xl overflow-hidden border border-border-subtle bg-white shadow-2xs">
                <Image
                  src={proofPreview}
                  alt="Pratinjau bukti transfer"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-cetiya-blue">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                <span className="truncate max-w-[200px]">{proofFile?.name}</span>
                <button
                  type="button"
                  onClick={handleRemoveProof}
                  className="p-1 rounded-md text-foreground/50 hover:text-rose-600 transition-colors"
                  title="Hapus foto bukti"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <label
                htmlFor="proof-upload"
                className="inline-block text-[11px] text-aryavamsa-gold-dark hover:underline cursor-pointer font-medium"
              >
                Klik untuk mengganti foto bukti transfer
              </label>
            </div>
          ) : (
            <label htmlFor="proof-upload" className="cursor-pointer block space-y-2 py-3">
              <div className="w-12 h-12 rounded-2xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark flex items-center justify-center mx-auto shadow-2xs border border-aryavamsa-gold/30">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-xs sm:text-sm font-semibold text-foreground">
                Klik untuk mengunggah tangkapan layar bukti transfer
              </div>
              <p className="text-[11px] text-foreground/60">
                Format PNG, JPG, JPEG, atau WebP (Maksimal 8MB)
              </p>
            </label>
          )}
        </div>
      </div>

      {/* Error Alert Box */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2.5 shadow-2xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Submit Action Button */}
      <div className="pt-2 space-y-3">
        <button
          type="submit"
          disabled={loading || !currentNumAmount || !proofFile}
          className="w-full py-3.5 px-6 rounded-2xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-aryavamsa-gold/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <CetiyaSpinner size="sm" variant="white" />
              <span>Memproses Konfirmasi Donasi...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>
                {currentNumAmount > 0
                  ? `Kirim Konfirmasi Donasi (${formatCurrency(currentNumAmount)})`
                  : 'Tentukan Nominal Donasi'}
              </span>
            </>
          )}
        </button>

        {/* PRD Compliance Guarantee Note */}
        <p className="text-[11px] text-center text-foreground/65 leading-relaxed flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>
            Setiap donasi diverifikasi manual oleh Bendahara sebelum masuk ke Buku Kas Umum Cetiya.
          </span>
        </p>
      </div>
    </form>
  )
}
