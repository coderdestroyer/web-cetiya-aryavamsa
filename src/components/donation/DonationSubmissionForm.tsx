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
  Maximize2,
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

  // 1. Success confirmation view
  if (successResult) {
    return (
      <div className="rounded-3xl border border-emerald-500/40 bg-surface p-6 sm:p-8 text-center space-y-5 shadow-lg">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            Konfirmasi Berhasil Terkirim
          </span>
          <h3 className="font-serif text-2xl font-bold text-cetiya-blue-dark">
            Anumodana atas Kebajikan Anda!
          </h3>
          <p className="text-xs sm:text-sm text-foreground/80 max-w-md mx-auto leading-relaxed">
            {successResult.message}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-surface-muted border border-border-subtle max-w-sm mx-auto text-left space-y-1.5 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-foreground/60">Nomor Referensi:</span>
            <strong className="text-cetiya-blue-dark">{successResult.referenceNumber}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/60">Program:</span>
            <span className="font-sans truncate text-foreground font-medium">{campaign.title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/60">Email Donatur:</span>
            <span className="font-sans truncate text-foreground font-medium">{donorEmail || user?.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/60">Nominal:</span>
            <strong className="text-aryavamsa-gold-dark">
              Rp {Number(amount).toLocaleString('id-ID')}
            </strong>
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
            className="px-5 py-2.5 rounded-xl border border-border-subtle hover:bg-surface-muted text-xs font-semibold text-foreground transition-all cursor-pointer"
          >
            Kirim Donasi Lainnya
          </button>
          <button
            type="button"
            onClick={() => router.push('/dashboard/donasi')}
            className="px-5 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            Lihat Status di Riwayat Donasi
          </button>
        </div>
      </div>
    )
  }

  // 2. Authentication Loading Check
  if (isAuthChecking) {
    return (
      <div className="rounded-3xl border border-border-subtle bg-surface p-12 text-center space-y-3 flex flex-col items-center justify-center min-h-[260px]">
        <CetiyaSpinner size="md" variant="brand" />
        <p className="text-xs font-medium text-foreground/70">Memeriksa status akun...</p>
      </div>
    )
  }

  // 3. User NOT Logged In View (PRD Section 14)
  // Form donasi TIDAK ditampilkan langsung saat belum login. Tampilkan arahan login yang bersih dan informatif.
  if (!user) {
    return (
      <div className="rounded-3xl border border-border-subtle bg-surface p-6 sm:p-8 space-y-6 shadow-sm text-center font-sans">
        <div className="w-14 h-14 rounded-full bg-aryavamsa-gold-pale text-aryavamsa-gold-dark flex items-center justify-center mx-auto shadow-2xs">
          <Lock className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-cetiya-blue-dark">
            Masuk untuk Melakukan Donasi
          </h3>
          <p className="text-xs sm:text-sm text-foreground/75 max-w-md mx-auto leading-relaxed">
            Untuk melakukan penyaluran dana dan mengirimkan bukti transfer, silakan masuk ke akun Anda terlebih dahulu agar donasi tercatat di sistem pembukuan dan riwayat donasi Anda.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href={`/login?redirectTo=/donasi/${campaign.slug}`}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk ke Akun</span>
          </Link>

          <Link
            href={`/register?redirectTo=/donasi/${campaign.slug}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-surface hover:bg-surface-muted border border-border-subtle text-foreground text-xs sm:text-sm font-semibold transition-all cursor-pointer"
          >
            <User className="w-4 h-4 text-aryavamsa-gold-dark" />
            <span>Daftar Akun Baru</span>
          </Link>
        </div>
      </div>
    )
  }

  // 4. Logged-in User Form (Sederhana, bersih, dan natural)
  return (
    <form onSubmit={handleSubmit} className="space-y-6 font-sans">
      {/* 1. Rekening Penyaluran Dana */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-aryavamsa-gold-dark" />
          <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
            1. Rekening Penyaluran Dana
          </h3>
        </div>

        {paymentMethods.length > 1 && (
          <div className="grid grid-cols-2 gap-2">
            {paymentMethods.map((pm) => (
              <button
                type="button"
                key={pm.id}
                onClick={() => setSelectedMethodId(pm.id)}
                className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                  selectedMethod?.id === pm.id
                    ? 'border-aryavamsa-gold bg-aryavamsa-gold-pale/60 text-buddha-bronze shadow-xs'
                    : 'border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80'
                }`}
              >
                <div className="font-serif text-sm font-bold truncate">{pm.bank_name}</div>
                <div className="font-mono text-[11px] text-foreground/70">{pm.account_number}</div>
              </button>
            ))}
          </div>
        )}

        {selectedMethod && (
          <div className="p-4 rounded-2xl bg-surface-muted border border-border-subtle space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-buddha-bronze/70">
                  {selectedMethod.bank_name}
                </span>
                <div className="font-mono text-lg font-bold text-cetiya-blue-dark tracking-tight">
                  {selectedMethod.account_number}
                </div>
                <div className="text-xs text-foreground/75">
                  a.n. <strong className="text-foreground">{selectedMethod.account_holder}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(selectedMethod.account_number.replace(/\D/g, ''))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border-subtle text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors cursor-pointer self-start sm:self-center"
              >
                {copiedAccount === selectedMethod.account_number.replace(/\D/g, '') ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    <span>Salin No</span>
                  </>
                )}
              </button>
            </div>

            {selectedMethod.qr_image_url && (
              <div className="pt-3 border-t border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => setIsQrModalOpen(true)}
                    className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-aryavamsa-gold/40 hover:border-aryavamsa-gold bg-white p-1 shrink-0 group cursor-pointer transition-all shadow-2xs hover:shadow-md"
                    title="Klik untuk memperbesar QR Code"
                  >
                    <Image
                      src={selectedMethod.qr_image_url}
                      alt={`QRIS ${selectedMethod.bank_name}`}
                      fill
                      className="object-contain group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Maximize2 className="w-5 h-5 drop-shadow" />
                    </div>
                  </button>

                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-cetiya-blue-dark">QRIS Pembayaran Resmi</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Bisa Scan
                      </span>
                    </div>
                    <p className="text-xs text-foreground/75 leading-relaxed max-w-sm">
                      Pindai QRIS di atas melalui m-Banking atau E-Wallet pilihan Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsQrModalOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-aryavamsa-gold-dark hover:text-buddha-bronze transition-colors cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Klik untuk Perbesar QRIS</span>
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

      {/* 2. Nominal Donasi */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
        <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
          2. Nominal Donasi
        </h3>

        <div className="grid grid-cols-3 gap-2">
          {PRESET_AMOUNTS.map((amt) => (
            <button
              type="button"
              key={amt}
              onClick={() => setAmount(amt)}
              className={`py-2 px-1 text-xs rounded-xl border font-semibold transition-all cursor-pointer ${
                Number(amount) === amt
                  ? 'border-aryavamsa-gold bg-aryavamsa-gold-pale text-buddha-bronze shadow-2xs'
                  : 'border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80'
              }`}
            >
              Rp {amt.toLocaleString('id-ID')}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground/75">Atau Masukkan Nominal Sendiri (Rp)</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-foreground/60">
              Rp
            </span>
            <input
              type="number"
              min="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Contoh: 150000"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold transition-all"
            />
          </div>
        </div>
      </div>

      {/* 3. Identitas & Pelimpahan Jasa */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
        <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
          3. Identitas & Pelimpahan Jasa
        </h3>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-foreground/80">Nama Donatur / Atas Nama *</label>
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
              <label className="text-xs font-medium text-foreground/80">Nomor WhatsApp / HP</label>
              <input
                type="tel"
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                placeholder="0812xxxxxxx"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
              />
            </div>

            {/* Email Field: Tampilan normal seperti input lainnya, langsung terisi otomatis */}
            <div>
              <label className="text-xs font-medium text-foreground/80">Email</label>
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
            <label className="text-xs font-medium text-foreground/80">Pesan Doa / Pelimpahan Jasa (Pattidana)</label>
            <textarea
              rows={2}
              value={userNote}
              onChange={(e) => setUserNote(e.target.value)}
              placeholder="Tuliskan doa kebajikan atau pelimpahan jasa untuk leluhur..."
              className="mt-1 w-full px-3.5 py-2 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
            />
          </div>
        </div>
      </div>

      {/* 4. Lampirkan Bukti Transfer */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
        <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
          4. Lampirkan Bukti Transfer *
        </h3>

        <div className="border-2 border-dashed border-border-subtle hover:border-aryavamsa-gold rounded-2xl p-4 sm:p-6 text-center transition-all">
          <input
            type="file"
            id="proof-upload"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <label htmlFor="proof-upload" className="cursor-pointer block space-y-2">
            {proofPreview ? (
              <div className="space-y-3">
                <div className="relative aspect-[16/9] max-w-xs mx-auto rounded-xl overflow-hidden border border-border-subtle">
                  <Image
                    src={proofPreview}
                    alt="Pratinjau bukti transfer"
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cetiya-blue">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>{proofFile?.name}</span>
                </div>
                <p className="text-[11px] text-foreground/60">Klik untuk mengganti foto bukti transfer</p>
              </div>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-aryavamsa-gold-pale text-aryavamsa-gold-dark flex items-center justify-center mx-auto">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-xs sm:text-sm font-semibold text-foreground">
                  Klik untuk mengunggah tangkapan layar bukti transfer
                </div>
                <p className="text-[11px] text-foreground/60">
                  Format PNG, JPG, JPEG (Maksimal 8MB)
                </p>
              </>
            )}
          </label>
        </div>
      </div>

      {/* Error alert */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 px-6 rounded-2xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-aryavamsa-gold/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
      >
        {loading ? (
          <>
            <CetiyaSpinner size="sm" variant="white" />
            <span>Memproses Bukti Donasi...</span>
          </>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4" />
            <span>Kirim Konfirmasi Donasi Sekarang</span>
          </>
        )}
      </button>

      <p className="text-[11px] text-center text-foreground/65 leading-relaxed">
        Seluruh donasi yang masuk akan diverifikasi secara manual oleh Bendahara Cetiya demi menjaga akuntabilitas dan keterbukaan pembukuan kas.
      </p>
    </form>
  )
}
